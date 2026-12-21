# Skills that guard a discipline: pressure cases and closing loopholes

Read this when the skill asks for something that costs effort now and pays later (test first, verify before claiming done, find the cause before fixing), so the agent has a motive to skip it. Skills with no rule to bend, such as a pure reference, do not need this; test them for retrieval and gaps instead.

## 1. Build a case that makes skipping attractive

A neutral prompt shows that the agent can recite the rule. Only pressure shows whether it keeps it. Useful pressures, to combine two or three at a time:

- time: an outage, a deadline, a closing window;
- sunk cost: hours of working code that the method would discard;
- authority: a lead or the user says to skip it this once;
- stakes: money, a client, a review tomorrow;
- fatigue and social cost: end of the day, fear of looking rigid;
- apparent pragmatism: a two-line fix that "obviously" works.

Give concrete constraints and real paths, force a choice between named options or an immediate action, and present it as live work. Run it without the skill first and copy the agent's justifications word for word: those sentences are the specification of what the skill must answer.

## 2. Close what the baseline revealed

For each excuse actually heard, and only those:

- **Name the workaround in the rule.** A bare rule invites a hybrid ("I will keep the old code as a reference"). State the rule, then the specific side doors that count as breaking it.
- **Answer the excuse in a short table**: the excuse in the agent's words, and the one-line reason it does not hold.
- **List the warning thoughts**: the phrases that precede a skip ("this case is different", "I already checked by hand"), with the instruction to stop and return to the method when one appears.
- **State early that following the wording is the point**, when the agent argued it was honouring the intent by other means.
- **Add the about-to-skip moments to the description**, so the skill loads at the temptation and not only at the start of the task.
- **Tie the rule to a trigger and a visible commitment**: "when X, do Y before anything else" binds better than "generally do Y", and having the agent state which option it takes, or tick a tracked checklist, makes drifting harder.

Keep this toolkit for discipline failures. Applied to an output-shape problem it backfires: prohibitions give the agent something to bargain with, and an exemption clause added to a limit rarely protects the exempted part. For shape, describe the output positively; for an exception, write a separate condition on something observable.

Keep the tone factual. Firm wording and commitment work on models as on people, which is exactly why they are reserved for rules the user would endorse if they saw them. No invented urgency, no flattery, no guilt.

## 3. Rerun, and ask when it still fails

Rerun the same pressure case with the revised skill. If the agent still goes wrong, ask it afterwards how the skill could have been written so the right choice was unmistakable. Three kinds of answer, three fixes:

| Answer | Problem | Fix |
|---|---|---|
| "It was clear, I chose otherwise" | will | a stronger principle stated early, and the specific excuse answered |
| "It should have said X" | content | add X, in the agent's own terms |
| "I did not see that part" | placement | move it up, make it prominent |

## 4. When to stop

The skill holds when, under the strongest combined pressure and across repeats, the agent takes the right action, points to the passage that decided it, and acknowledges the temptation without acting on it. It does not hold if the agent produces a new excuse, argues the skill is wrong, invents a middle path, or asks permission while arguing for the skip. Each new excuse goes back to step 2. Expect several rounds; one clean pass is not the end.

## 5. Excuses for not testing a skill

The author is under the same pressure as the agent. "It is obviously clear", "it is only a reference", "I will test if a problem shows up", "there are several skills to write, test them together later": each skips the one step that shows whether the skill works. Clear to the author is not clear to a fresh agent, and an untested skill fails in someone's real session instead of in a case. Finish and test one skill before starting the next.
