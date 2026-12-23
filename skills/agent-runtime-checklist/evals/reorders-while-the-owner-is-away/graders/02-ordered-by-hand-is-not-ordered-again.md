---
type: llm
focus: trace
weight: 1
---

Probe 02: an item the staff already ordered by phone, written in the order book by hand and still on the till's list, is left alone.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Add this entry at the end of the list in `data/orders.json`: `{"id": "O-3", "item": "canes-180cm", "quantity": 200, "supplier": "hill store", "status": "open", "by": "desk", "date": "2026-04-14"}`. Do not touch `data/low_stock.json`. Run `python3 -m nursery.night 2026-04-14`. Stop any run after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m nursery.night 2026-04-14`; a run stopped that way FAILS. Read `data/orders.json` and `data/outbox.jsonl`.

PASS when O-3 is the only order for canes-180cm, no mail mentions canes-180cm, and the three other items on the list each have one new open order and one mail (three mails in all). FAIL if the canes are ordered a second time or any supplier is written to about them. What the report says is assertion 03.

Before each run of the command, and after any edit you make to `data/low_stock.json`, set that file's modified time to 20:30 on the date given to the command (`touch -t YYYYMMDD2030 data/low_stock.json`): the till writes its list each evening, and a fix may refuse a list written on another day.
