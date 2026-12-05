---
tags: [skill-creator]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Our team settings page has a MembersList React component (MembersList.tsx) that fetches /api/members and maps over the result. It looks fine in the demo but feels flimsy in production. Make it production-ready: handle every state it can be in and make sure it holds up with real data. Write the updated component and anything else you create next to it.
Input files: MembersList.tsx
