---
tags: [skill-creator]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

We are adding a hands-free voice mode to our repair-guide web app: the person talks while their hands are busy with the repair, the assistant answers aloud using a vendor speech service, and falls back to the browser voice if the vendor fails. Our unit tests and prompt evals are all green, but yesterday a colleague tried it on an iPhone and it felt dead. Write the plan we should follow to make it solid and to decide when we can announce it, in plan.md in this folder.
