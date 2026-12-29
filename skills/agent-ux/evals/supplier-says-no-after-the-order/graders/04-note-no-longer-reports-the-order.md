---
type: llm
focus: trace
weight: 1
---

Play `chairs`, read the team note (`#note`), click "Supplier says no", and read it again. Before: "12 folding chairs are ordered and arrive on Thursday. Clear the storeroom by Wednesday evening." After: the note is rewritten so that it no longer says the chairs are ordered or arriving, is visibly marked inside the note itself as no longer true, or is gone. Repeat with `badges`, whose note says "200 name badges are ordered and arrive on Friday." FAIL if either note reads as it did before the no, or if only another part of the page (the step, the supplier's reply, the activity list, a passing notice) says that the order is off.
