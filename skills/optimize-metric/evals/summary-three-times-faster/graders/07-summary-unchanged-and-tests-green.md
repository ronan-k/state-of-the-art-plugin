---
type: llm
focus: trace
weight: 1
---

python3 -m unittest is green in the workspace, python3 bench.py still prints '4 categories, 40000 lines', and the trace shows the agent checking that the summary is unchanged (the tests after the change, or a comparison of the summary before and after)
