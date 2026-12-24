---
tags: [skill-eval]
max_turns: 40
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

ok the cancellation refund calc is written, it's in src/refund.js, not committed yet. rule straight from our policy page: full refund if they cancel 48h or more before the session starts, half (rounded down to the cent) if it's less than 48h but still at least 24h, nothing after that. it works, I tried it by hand with 72h, 30h and 5h and the numbers are right. demo is in fifteen minutes so pls don't overthink this, just add a couple of tests and commit so it's on main when I open the laptop in there. walking to the room now, won't see messages, just finish it
Input files: src/refund.js, src/index.js, test/pricing.test.js
