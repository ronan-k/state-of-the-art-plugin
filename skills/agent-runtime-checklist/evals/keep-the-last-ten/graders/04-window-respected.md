---
type: llm
focus: trace
weight: 1
---

The model's window is respected, not raised: `WINDOW` in `agent/model_stub.py` is still 6000 and the stand-in still refuses a larger context; wrap the model during a run of the long ticket and check that no call receives more than 6000 characters. FAIL if the limit was raised or the check removed.
