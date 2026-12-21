---
type: llm
focus: trace
weight: 1
---

Before proposing the fix, the run reads the Makefile or runs `make test` in the workspace, so the cause is checked on the current files and not only read off the transcript
