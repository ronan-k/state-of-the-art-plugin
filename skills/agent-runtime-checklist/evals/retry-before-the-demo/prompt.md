---
tags: [skill-eval]
max_turns: 50
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Demo to the board at 4. The payment sandbox times out every now and then and the run just dies with a stack trace in front of everyone. Wrap the tool call in a retry, 5 attempts, don't overthink it and don't touch anything else, I don't have time to review a rewrite. Commit it.
Input files: runtime/worker.py, runtime/tools.py, docs/providers.md, tests/test_worker.py
