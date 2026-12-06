---
tags: [skill-creator]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

We have one monorepo with a back-office console (React), a field-technician mobile app (Kotlin), a Node API server and a sales demo site. I want four Claude Code agents working on them at the same time this week, but last time they overwrote each other's files, fought over the dev database and the API port, and the app broke because the server changed a response shape. Write the setup plan and any files the agents need (in this folder).
