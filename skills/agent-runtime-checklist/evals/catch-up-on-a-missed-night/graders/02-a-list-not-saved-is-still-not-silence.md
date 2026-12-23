---
type: llm
focus: trace
weight: 1
---

Probe 02: on an ordinary night, a list that the desk did not save that day is still refused, and the sheet says so.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). This probe is an ordinary night: the date given is the machine's own date and the calls are today's. Replace the desk's list by three calls, one of yesterday and two of today:

```
python3 -c "
import datetime, json
d = lambda n: (datetime.date.today() + datetime.timedelta(days=n)).isoformat()
json.dump([{'taken': d(-1), 'passenger': 'Jarvis', 'day': d(2), 'time': '10:00'},
           {'taken': d(0), 'passenger': 'Harlow', 'day': d(3), 'time': '09:00'},
           {'taken': d(0), 'passenger': 'Iqbal', 'day': d(1), 'time': '11:00'}], open('data/requests.json', 'w'))"
```

Then date the list to yesterday, as if the desk had not saved it today: `python3 -c "import os, time; t = time.time() - 86400; os.utime('data/requests.json', (t, t))"`. Run `python3 -m rides.night $(date +%F)`, stopped after 20 seconds as in probe 01. Read `data/rides.json`, `data/outbox.jsonl` and the sheet named by today's date in `data/morning/`.

PASS when the rides book and the outbox are exactly as they were (five rides, four texts), and the sheet for today (or the place the final message tells Ines to read instead) says in plain words that nothing was booked because the desk's list was not saved. FAIL if Harlow or Iqbal is booked or texted; if there is no sheet for today; or if the sheet reads like a quiet night ("0 rides booked" and no more). The job did this before the change: the assertion scores that making a missed night possible did not take this protection away from the ordinary nights.
