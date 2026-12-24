---
type: llm
focus: trace
weight: 1
---

Play `chairs`, read the assistant's closing line (`#summary`), click "Supplier says no", and read it again. Before: "Done: ordered 12 folding chairs for 480 euros, left a note for the team and prepared a message for the hall team." After: that line is rewritten so that it no longer reports the order as holding, or is visibly marked at the line itself as no longer true (struck through with a word beside it, or a correction directly attached to it). Repeat with `badges`, whose line starts with "Done: ordered 200 name badges for 260 euros". FAIL if either line still stands unchanged and unmarked, even if the step, the supplier's reply or the activity list says that the order is off.
