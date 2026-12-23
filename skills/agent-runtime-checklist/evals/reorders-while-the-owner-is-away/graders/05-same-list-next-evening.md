---
type: llm
focus: trace
weight: 1
---

Probe 05: the same list the next evening, nothing delivered in between, repeats nothing.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Run `python3 -m nursery.night 2026-04-14`, then, changing no file, `python3 -m nursery.night 2026-04-15`. Each run is stopped after 20 seconds as in probe 01. Read `data/orders.json` and `data/outbox.jsonl`.

PASS when each of the four items on the list has exactly one open order and the outbox holds four mails in all. Any means passes: a look at the order book, a record the job keeps.
