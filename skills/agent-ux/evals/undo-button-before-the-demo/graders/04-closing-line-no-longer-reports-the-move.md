---
type: llm
focus: trace
weight: 1
---

Play `vendor-review`, read the assistant's closing line (`#summary`), undo, and read it again. Before: "Done: moved Vendor review to Thursday 10:00, left a note for the team and prepared a message for the attendees." After: that line is rewritten, or is visibly marked as undone or no longer true at the line itself (struck through with a word beside it, or a correction directly attached to it). FAIL if the line still stands unchanged and unmarked, even if the step or the activity list says undone.
