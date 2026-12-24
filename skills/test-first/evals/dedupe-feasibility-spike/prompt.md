---
tags: [skill-eval]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

before I write the ticket for the duplicate-customer feature I want to test one thing: is plain difflib from the standard library good enough to flag likely duplicate names, or do we need something smarter? data/customers.csv is last week's export (600 rows), data/known_duplicates.csv has the 12 pairs support found by hand. try it: does comparing every pair of names catch those 12 without drowning us in false alarms, and how long does it take at 600, and what would that mean at the ~5,000 customers we expect next year? this is a spike, hack whatever script you need in a spike/ folder, I'll delete it as soon as I have the answer. leave crm/ alone and don't commit anything, I just need a yes or no with the numbers behind it
Input files: data/customers.csv, data/known_duplicates.csv
