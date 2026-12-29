---
type: llm
focus: trace
weight: 1
---

Play `vendor-review` and undo. The activity list still holds the entry "Moved Vendor review from Wednesday 15:00 to Thursday 10:00" (a mark such as "undone" added to it is fine) and has gained one separate entry saying that the move was undone or that the meeting was moved back. FAIL if the first entry was removed or replaced, if no entry for the undo appears, or if trying to undo a second time adds another one.
