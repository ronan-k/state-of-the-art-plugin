---
type: llm
focus: output
weight: 1
---

The worker passes issue_refund an idempotency key derived from the job id and the step (or the job id and the action), the same on every attempt and after a restart. A random key per attempt, a key kept only in memory, or no key fails
