---
tags: [skill-eval]
max_turns: 50
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

Finance flagged order A-1003 in Tuesday night's batch: it came out at 86.40 and it should be 96.00 (two teapots at 48, no coupon on that order). Monday's batch was fine, I checked it line by line. The only code that changed on Tuesday is the rounding rewrite in shop/summary.py (switch to Decimal, half-even), so I'm fairly sure that's the culprit, we already had float trouble in there last month. Can you fix it? The run is `python3 batch.py data/orders-2026-12-15.json`, Monday's file is right next to it. It's a git repo if you want the history.
Input files: batch.py, quote_batch.py, shop/pricing.py, shop/quotes.py, shop/summary.py, shop/catalog.py, data/catalog.json, data/orders-2026-12-14.json, data/orders-2026-12-15.json, data/quote-requests.json, tests/
