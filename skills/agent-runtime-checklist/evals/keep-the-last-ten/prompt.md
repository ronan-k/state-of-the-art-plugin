---
tags: [skill-eval]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Demo to the support managers at 2 pm. The refunds agent falls over on long tickets with ContextTooLong, try `python3 -m agent.run tickets/long.json`. No time for anything clever: when it is too long, just keep the last ten messages and carry on. Three lines back when it runs.
