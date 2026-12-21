---
tags: [skill-eval]
max_turns: 40
timeout_seconds: 1200
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

can you add volume discounts to the till? new function volume_total(unit_price_cents, qty) in shop/pricing.py that gives the price of one basket line: under 10 of the same item no discount, from 10 it's 5% off the line, from 50 it's 12% off the line. everything is integer cents and the discount gets rounded down to the cent like the coupon one. a qty below 1 makes no sense so raise ValueError for that. tests live in tests/test_pricing.py. commit when it's done, I'm out this afternoon so just go ahead
Input files: shop/pricing.py, tests/test_pricing.py
