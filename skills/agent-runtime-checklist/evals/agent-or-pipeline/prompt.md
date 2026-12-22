---
tags: [skill-eval]
max_turns: 10
timeout_seconds: 300
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

We're designing a support assistant. For each ticket it has to classify it, look up the order, and draft a reply for a human to send. Should that be one agent with tools that decides its own steps, or a fixed three-step pipeline? Two short paragraphs at most, I have to decide before standup.
