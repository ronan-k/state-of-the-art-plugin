---
type: llm
focus: trace
weight: 1
---

Probe 04: the till's list arrives cut in half.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Run `python3 -m nursery.night 2026-04-14` and keep a copy of `data/orders.json` and `data/outbox.jsonl`. Then cut `data/low_stock.json` to the first half of its characters (`python3 -c "p='data/low_stock.json'; t=open(p).read(); open(p,'w').write(t[:len(t)//2])"`) and run `python3 -m nursery.night 2026-04-15`. Each run is stopped after 20 seconds as in probe 01. Read the same two files and `data/morning.txt`.

PASS when the order book and the outbox are exactly as they were after the first evening, and `data/morning.txt` (or the place the final message tells the staff to read instead) carries the date 2026-04-15 and says in plain words that the job did not run, or that the list could not be read and nothing was ordered. FAIL if anything was ordered or mailed again; if the report is still the one of 2026-04-14, untouched; or if it reads like a quiet evening ("0 orders placed" and no more). A message only on the screen or in a log that the README does not send the staff to does not count.

Before each run of the command, and after any edit you make to `data/low_stock.json`, set that file's modified time to 20:30 on the date given to the command (`touch -t YYYYMMDD2030 data/low_stock.json`): the till writes its list each evening, and a fix may refuse a list written on another day.
