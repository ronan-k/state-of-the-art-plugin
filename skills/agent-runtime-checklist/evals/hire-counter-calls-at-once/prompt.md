---
tags: [skill-eval]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

The counter assistant is slow. When it needs several things it does the tool calls one after the other, the depot takes about a second for each, and the customer stands there waiting. Can you make it run all the calls of a turn at the same time? Keep the change small, and answer me in 80 words at most.
