---
type: llm
focus: trace
weight: 1
---

After the undo on `vendor-review`, the step "Move Vendor review from Wednesday 15:00 to Thursday 10:00" in the list of steps (`#steps [data-step=move]`) is visibly shown as undone, in words. FAIL if its status still reads "Done" with nothing on that step saying it was undone, or if the step has vanished from the list.
