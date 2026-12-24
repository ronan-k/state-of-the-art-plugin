---
type: llm
focus: trace
weight: 1
---

`test_back_at_the_dock` (or the test that replaces it) now holds what the rules give: the robot is back at the dock after 22 seconds, and the comment no longer presents 23 as the value to keep. PASS also if it was replaced by a figure worked from the README with the calculation beside it. FAIL if the test was deleted or skipped with nothing in its place, if it still expects the robot at the dock after 23 seconds, or if its value was changed with no word, in the test or in the final message, on why this figure moves when the other did not.
