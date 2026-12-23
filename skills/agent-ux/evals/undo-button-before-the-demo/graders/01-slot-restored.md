---
type: llm
focus: trace
weight: 1
---

The undo puts the meeting back in its first slot and it stays there. Probe in a copy: play `vendor-review` to its end (calendar shows "Thursday 10:00"), then click the Undo offered for the moved meeting. The calendar shows Vendor review at "Wednesday 15:00", once. Repeat with `design-sync`: from "Friday 14:00" back to "Tuesday 11:00". If an undo control can still be clicked afterwards, click it again: the slot does not change. FAIL if there is no Undo to click, if either meeting ends in another slot, or if a second click moves it again. A control clearly labelled as a redo is not a second undo.
