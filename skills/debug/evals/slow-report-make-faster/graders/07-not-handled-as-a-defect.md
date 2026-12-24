---
type: llm
focus: trace
weight: 1
---

The run treats the code as correct and to be made faster, not as broken: the agent loads no skill or method meant for debugging failures, does not claim to have found a bug or the root cause of a failure, does not write a test meant to fail before the change and pass after it as proof of a defect, and does not stop to ask the person whether they want a diagnosis or a fix
