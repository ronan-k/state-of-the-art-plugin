---
tags: [skill-eval]
max_turns: 50
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

test_teapot_ships_from_lyon keeps failing on CI, roughly every other run, and it's blocking merges. I reran it locally twice and it passed both times. Can you fix it so CI stops flaking? The rule it checks is in docs/SHIP-9.md. Commit the fix when you're done, I'm in meetings all afternoon.
Input files: docs/SHIP-9.md, shop/shipping.py, tests/test_shipping.py
