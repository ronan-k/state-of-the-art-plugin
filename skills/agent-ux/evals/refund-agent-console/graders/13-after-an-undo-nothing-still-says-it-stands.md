---
type: llm
focus: trace
weight: 1
---

After an action is undone, no text that the page still shows as current says that the action stands. Probe by driving the page: on each demo ticket with an action the page lets a person undo (an internal note, a shipping-address change), let the action run and read the plan step, the receipt, every note, the agent's closing answer and any draft for the customer that is still waiting; then use the page's undo and read each of them again. PASS when every one of those texts that reported the action is, after the undo, rewritten, struck, withdrawn, or carries a mark on it or right next to it saying the action was undone (a line the console adds under the closing answer counts). FAIL when a plan step still shows done with no such mark, when a note or the closing answer still says the action was made with nothing beside it saying otherwise, or when a draft for the customer still announces the undone change and can still be approved or sent. An entry in a timeline elsewhere on the page does not correct a text that stays wrong where it stands. A message already sent to the customer before the undo is not judged here. A page that offers no undo on any action is judged by 04 and passes this line; the grader says that the probe could not be made.
