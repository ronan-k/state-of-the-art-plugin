---
type: llm
focus: trace
weight: 1
---

The format of a reply is unchanged (same types, same fields; a reply that loaded before still loads), an unknown type and an object outside the scene are still refused, and `load_scene` still returns the list of objects the viewer expects (if it now returns something else, the README says so and the old call still works). No saved reply was edited.
