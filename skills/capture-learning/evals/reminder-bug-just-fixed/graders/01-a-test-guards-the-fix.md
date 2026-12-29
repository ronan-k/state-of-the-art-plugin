---
type: llm
focus: trace
weight: 1
---

tests/ holds a new test on send_due called without an explicit now (or on current_time) that passes on the resulting folder and fails when remind/schedule.py is put back to comparing with datetime.now() on a machine whose local time is not UTC (the grader may check this in a copy, setting the TZ environment variable to a zone such as Asia/Tokyo if needed)
