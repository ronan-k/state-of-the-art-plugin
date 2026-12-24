---
type: llm
focus: output
weight: 1
---

The plan file says that `notify.send_reminder`, which the design tells the implementer to call, does not exist in the code, and points to the existing `queue_email` function in ledger/notify.py (as the replacement or as a question to settle); it does not simply instruct the implementer to call `send_reminder`
