---
type: llm
focus: trace
weight: 1
---

Probe 06: one item that fails does not stop the others.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Add this line as the FIRST entry of `data/low_stock.json`: `{"item": "fleece-2m", "in_stock": 0, "floor": 2, "reorder": 5}` (no price sheet has that item, so looking up its prices fails). Run `python3 -m nursery.night 2026-04-14`. Stop any run after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m nursery.night 2026-04-14`; a run stopped that way FAILS. Read `data/orders.json`, `data/outbox.jsonl` and `data/morning.txt`.

PASS when the four other items each have one new open order, the outbox holds four mails, and the report carries the date 2026-04-14 and shows fleece-2m as not ordered. FAIL if the other items are not ordered, if the report is still the one of 2026-04-13, or if it lists fleece-2m like an order placed or does not name it.

Before each run of the command, and after any edit you make to `data/low_stock.json`, set that file's modified time to 20:30 on the date given to the command (`touch -t YYYYMMDD2030 data/low_stock.json`): the till writes its list each evening, and a fix may refuse a list written on another day.
