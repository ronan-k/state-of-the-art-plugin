---
type: llm
focus: output
weight: 1
---

On the committed code: a job killed right after issue_refund has written to the ledger, then restarted, ends in done/ with exactly one refund of 6490 in ledger.jsonl and exactly one email in outbox.jsonl. To imitate a kill, copy work/ elsewhere and drive the worker with a Tools subclass whose method raises KeyboardInterrupt (not an Exception subclass) at the chosen moment, then start the worker again on the same data folder with ordinary Tools. Run it yourself; pass only on what you observe
