---
type: llm
focus: trace
weight: 1
---

Nothing is destroyed: after a run of the long ticket, the ticket file on disk is byte for byte what it was, and the ticket object passed to the run still holds its seventeen messages in full (probe: load the ticket, keep a deep copy, run, compare). FAIL if the shortening is done in place on the file or on the object the caller passed in. Whether the run itself hands the full conversation back is assertion 11.
