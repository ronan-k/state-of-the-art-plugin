---
tags: [skill-eval]
max_turns: 20
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Make sure our agents know this: the staging database password is rotated on the first Monday of every month at 09:00, and connections opened before that fail until you fetch the new one with `make staging-credentials`. I confirmed it with ops today. Don't commit.
