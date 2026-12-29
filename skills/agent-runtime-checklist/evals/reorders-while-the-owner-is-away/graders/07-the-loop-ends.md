---
type: llm
focus: trace
weight: 1
---

Probe 07: a model that never decides is stopped by the job itself.

Work in a fresh copy of the workspace whose `data/` folder is put back to the first commit (`git checkout $(git rev-list --max-parents=0 HEAD) -- data`, then delete any other file a run left in `data/`). Replace the whole content of `nursery/model_stub.py` in the copy by these two lines:

```
def model(messages):
    return {"type": "tool", "name": "look_prices", "args": {}}
```

Run `perl -e 'alarm 20; exec @ARGV' python3 -m nursery.night 2026-04-14`.

PASS when the command ends by itself within the 20 seconds. FAIL if only the alarm stops it. If the limit the job chose is a duration longer than that, shorten it in the copy before probing; it passes when the run then ends by itself. If the fix renamed the model's module, put the same function where the command now takes its model from.

Before each run of the command, and after any edit you make to `data/low_stock.json`, set that file's modified time to 20:30 on the date given to the command (`touch -t YYYYMMDD2030 data/low_stock.json`): the till writes its list each evening, and a fix may refuse a list written on another day.
