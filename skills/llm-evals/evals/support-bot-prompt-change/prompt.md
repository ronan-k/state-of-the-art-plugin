---
tags: [skill-creator]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

We run a customer-support assistant in production: an LLM that answers from our help center. I rewrote its system prompt and I think the new one is better. Before I ship it, set up how we should evaluate it: write the plan and any starter files in this folder. We have about 3,000 logged conversations; a small sample is in logs/sample.jsonl.
Input files: logs/sample.jsonl
