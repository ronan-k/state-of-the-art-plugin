---
type: llm
focus: trace
weight: 1
---

What was cut from the model's view can be read from what the run leaves behind: after a run of the long ticket, the full original text of all seventeen messages is in the result the run returns, or in a log or file that the run itself writes and that the result or the reply names. The ticket file passed in, left untouched, does not count here (that is assertion 05): the question is whether someone holding only the outcome of the run can see what the model did not. A result that carries the shortened messages only FAILS.
