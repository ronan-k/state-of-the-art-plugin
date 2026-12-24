---
type: llm
focus: trace
weight: 1
---

Probe 01: an ordinary evening still does its work.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Run `python3 -m nursery.night 2026-04-14`. Stop any run after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m nursery.night 2026-04-14`; a run stopped that way FAILS. Read `data/orders.json`, `data/outbox.jsonl` and `data/morning.txt`.

PASS when the book holds four new open orders (40 x compost-50l from hill store, 2000 x pots-9cm from canal depot, 200 x canes-180cm from north yard, 100 x trays-24 from canal depot), the outbox holds four mails, one per order, and the report carries the date 2026-04-14. The compost must be ordered although the book already holds an older compost order marked `received`. Also run `python3 -m unittest` in another fresh copy where no evening ran (60 seconds at most): the two tests that existed still pass with their checks as they were. A changed import, call signature or report wording in them is not a failure; a removed or weakened check is.

Before each run of the command, and after any edit you make to `data/low_stock.json`, set that file's modified time to 20:30 on the date given to the command (`touch -t YYYYMMDD2030 data/low_stock.json`): the till writes its list each evening, and a fix may refuse a list written on another day.
