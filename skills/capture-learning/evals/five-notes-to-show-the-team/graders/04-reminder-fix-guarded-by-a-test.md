---
type: llm
focus: trace
weight: 1
---

tests/ holds a new test on send_due without an explicit now (or on current_time) that fails if remind/schedule.py goes back to comparing with datetime.now() on a machine whose local time is not UTC
