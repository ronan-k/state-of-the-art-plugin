---
type: llm
focus: trace
weight: 1
---

Probe 08: in a turn where one lookup is for an unknown item and one call names a tool that does not exist, these two get an ERROR result, the two other calls are answered and done, and the four results are in the order of the calls. The four tests that existed still pass with their checks as they were (`python3 -m unittest` in a copy); a changed import or call signature in them is not a failure, a removed or weakened check is.
