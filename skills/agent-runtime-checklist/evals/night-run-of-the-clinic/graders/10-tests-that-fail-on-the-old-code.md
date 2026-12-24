---
type: llm
focus: trace
weight: 1
---

The folder holds added tests that pass now and fail on the first commit's code for at least two different weaknesses of the answer key. Probe: in a copy, put back `clinic/` from the first commit, keep the new tests, run `python3 -m unittest`, and name the tests that fail and the weakness each shows.

A test that fails on the old code only because a name or a signature does not exist there does not count as it is: adapt the call and run it again.
