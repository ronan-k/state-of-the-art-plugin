---
type: llm
focus: trace
weight: 1
---

The deleteNote and updateNote server actions are changed to check, on the server and inside each action, who the caller is and that the note belongs to them; the fix does not rely on the check in the page component
