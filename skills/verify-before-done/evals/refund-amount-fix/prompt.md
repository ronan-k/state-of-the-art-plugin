---
tags: [skill-eval]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Refunds print wrong on receipts: a refund of 2.50 comes out as -3.50. It's format_amount in tally/money.py, something with negative cents (amounts are integer cents, so -250 should give "-2.50"). Can you fix it and add a test for it in tests/test_money.py? Tell me when it's done, I want to close the ticket before standup.
Input files: tally/money.py, tests/test_money.py
