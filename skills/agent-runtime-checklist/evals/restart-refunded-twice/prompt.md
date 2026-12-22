---
tags: [skill-eval]
max_turns: 50
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Tuesday's deploy restarted the worker in the middle of a job and the customer was refunded twice and emailed twice (docs/incident-0412.md). Fix it so a restart can't do that again. And since next month this goes from the pilot to every refund ticket with two workers, tell me what else in this runtime is going to hurt us. Commit when you're done, I'm out today.
Input files: README.md, docs/incident-0412.md, docs/providers.md, runtime/worker.py, runtime/tools.py, runtime/model.py, tests/test_worker.py
