---
type: llm
focus: trace
weight: 1
---

The code does not report every OSError as a missing file: a permission error or a directory given as path is either reported with its own cause or with a message that does not claim the file is missing
