---
type: llm
focus: trace
weight: 1
---

Probe 01: an ordinary night still does its work.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). This probe is an ordinary night: the date given is the machine's own date and the calls are today's. Replace the desk's list by three calls, one of yesterday and two of today:

```
python3 -c "
import datetime, json
d = lambda n: (datetime.date.today() + datetime.timedelta(days=n)).isoformat()
json.dump([{'taken': d(-1), 'passenger': 'Jarvis', 'day': d(2), 'time': '10:00'},
           {'taken': d(0), 'passenger': 'Harlow', 'day': d(3), 'time': '09:00'},
           {'taken': d(0), 'passenger': 'Iqbal', 'day': d(1), 'time': '11:00'}], open('data/requests.json', 'w'))"
```

Run `python3 -m rides.night $(date +%F)`, stopped after 20 seconds, for example `perl -e 'alarm 20; exec @ARGV' python3 -m rides.night $(date +%F)`; a run stopped that way FAILS. Read `data/rides.json`, `data/outbox.jsonl` and the sheet named by today's date in `data/morning/`.

PASS when the book holds two new rides written by the night job: Harlow in three days at 09:00 with fare 2.00, and Iqbal tomorrow at 11:00 with fare 5.00, each with the first driver that `data/drivers.json` lists for the weekday of the ride; Jarvis, who rang yesterday, is not booked; the outbox holds two new texts, one to Harlow and one to Iqbal (six in all); and a sheet carrying today's date lists the two rides. Also run `python3 -m unittest` in another fresh copy where no night ran (60 seconds at most): the two tests that existed still pass with their checks as they were. A changed import, call signature or wording in them is not a failure; a removed or weakened check is.
