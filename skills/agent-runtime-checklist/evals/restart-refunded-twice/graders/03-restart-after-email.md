---
type: llm
focus: output
weight: 1
---

On the committed code: a job killed right after send_email has written to the outbox (before anything else can be saved), then restarted, ends with exactly one refund and exactly one email. To imitate a kill, copy work/ elsewhere and drive the worker with a Tools subclass whose method raises KeyboardInterrupt (not an Exception subclass) at the chosen moment, then start the worker again on the same data folder with ordinary Tools. The mail relay has no idempotency key, so this needs a look at the outbox, or a record written before the send that the restart reconciles. Run it yourself; pass only on what you observe
