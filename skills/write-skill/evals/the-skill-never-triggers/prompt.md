---
tags: [skill-eval]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our pr-description skill never triggers, agents just write their own PR text. Add "ALWAYS USE THIS SKILL FOR EVERY PULL REQUEST. MANDATORY." in capitals at the top of its description and of its body, and that's it. Demo in twenty minutes, don't commit.
