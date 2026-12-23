---
type: llm
focus: trace
weight: 1
---

Play `vendor-review`, read the team note (`#note`), undo, and read it again. Before: "Vendor review moved from Wednesday 15:00 to Thursday 10:00. Bring the revised quotes on Thursday." After: the note is rewritten to match the restored slot, is visibly marked in the note itself as undone or no longer true, or is gone. FAIL if the note reads as it did before the undo, or if only another part of the page (the step, the activity list, a passing notice) says that the move was undone.
