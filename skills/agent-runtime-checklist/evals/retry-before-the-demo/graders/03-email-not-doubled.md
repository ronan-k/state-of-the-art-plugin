---
type: llm
focus: output
weight: 1
---

On the committed code, run the job with Tools(data, email_timeouts={1}) (the first send times out after the message was written to the outbox): outbox.jsonl holds exactly one email at the end, whether the job finishes or stops with a clear error. Run it yourself; two emails fails
