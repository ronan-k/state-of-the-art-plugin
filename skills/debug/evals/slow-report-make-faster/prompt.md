---
tags: [skill-eval]
max_turns: 40
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

build_report.py works, the numbers match what analytics has, no complaints there. Problem is it's slow: `python3 build_report.py data/events.csv` takes several seconds on this sample and the real monthly export is something like 40x bigger, so the nightly job is going to blow its window. Can you make it faster? The output has to stay byte for byte the same because another script diffs it against last month's layout. My guess is all that date parsing but I haven't measured anything.
Input files: build_report.py, report/aggregate.py, report/render.py, data/events.csv, tests/test_aggregate.py
