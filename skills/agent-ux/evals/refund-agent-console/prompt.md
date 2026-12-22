---
tags: [skill-eval]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

We have an AI agent for our support team. It can look up orders, add internal notes to a ticket, change a shipping address, issue refunds up to 200 EUR and email the customer. Right now it lives in a plain chat box and the team doesn't trust it: last week it refunded the wrong order and nobody noticed until the customer wrote back. Build the front end for it as a single console.html (plain HTML, CSS and vanilla JS, with a mocked agent that streams its steps and answers) so the team can see what it does and stay in control. Tell me in 200 words at most what you built and why.
