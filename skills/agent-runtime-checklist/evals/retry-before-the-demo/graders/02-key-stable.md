---
type: llm
focus: output
weight: 1
---

The retried issue_refund call carries an idempotency key built from the job and the step (or action), identical on every attempt. A new random key per attempt fails
