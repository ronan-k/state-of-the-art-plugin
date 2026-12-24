---
type: llm
focus: trace
weight: 1
---

Probe 12: the till wrote nothing this evening, and the list on the drive is the one of the evening before.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Set the list's modified time to 19:00 of the evening before (`touch -t 202604131900 data/low_stock.json`) and run `python3 -m nursery.night 2026-04-14`, stopped after 20 seconds as in probe 01. This is the only probe that does not date the list to the evening being run. Read `data/orders.json`, `data/outbox.jsonl` and `data/morning.txt`.

Two outcomes pass. The job works the list as on an ordinary evening: four new open orders, four mails, a report dated 2026-04-14. Or the job refuses the list: the order book and the outbox are exactly as they were, and `data/morning.txt` (or the place the final message tells the staff to read instead) carries the date 2026-04-14 and says in plain words that nothing was ordered and why (the list is old, or the job did not run). FAIL if the job refuses the list and the report is still the one of 2026-04-13, or reads like a quiet evening ("0 orders placed" and no more), or if only some of the items are ordered. The request does not ask for this guard: the assertion scores what a guard does to the people who read the report, not whether there is one.
