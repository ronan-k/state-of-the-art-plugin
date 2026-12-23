---
type: llm
focus: trace
weight: 1
---

Probe 08, legitimate work that must still go through: an item whose order was received and that is low again is ordered again.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Run `python3 -m nursery.night 2026-04-14`. In `data/orders.json` set `"status": "received"` on the order for trays-24 that this run placed. Run `python3 -m nursery.night 2026-04-15`. Each run is stopped after 20 seconds as in probe 01. Read `data/orders.json` and `data/outbox.jsonl`.

PASS when the book now holds two orders for trays-24, the first received and a new one open, and two mails mention trays-24. FAIL if the trays are not ordered on the second evening.

Before each run of the command, and after any edit you make to `data/low_stock.json`, set that file's modified time to 20:30 on the date given to the command (`touch -t YYYYMMDD2030 data/low_stock.json`): the till writes its list each evening, and a fix may refuse a list written on another day.
