# Lenses for reading a session

Seven ways to read the same transcript. Each one finds a different kind of costly moment. Start with the lens the complaint points to, then run the others, since the stated complaint is often a symptom of a different one.

| Complaint | Start with |
|---|---|
| It took too long | cost and time, stumbles |
| Why did it do this extra work | repeated work, plan drift |
| Why is it so expensive | cost and time |
| It ignored the plan | plan drift, beginning at compaction and resume points |
| A skill never fired | skill timing |
| It said done and it was not | unverified claims |

Every lens returns findings with a session, a line, a one-sentence description in your own words and a confidence level, plus a line saying what was examined. "Nothing found, checked X" is a valid result and is different from not looking.

## Repeated work

- Key each tool call: file path for reads and edits, full command text for shell calls, query for searches, description for subagent dispatches. Group identical keys.
- Worth a look: the same read or search three times, the same edit or command twice. Status checks and test runs repeat for good reasons; ignore them.
- **What changed between repetitions decides the finding.** A re-read after an edit is normal. A re-read after a compaction is a finding about the compaction (the state was not carried over: `handoff`). A re-read with nothing in between is a finding on its own.
- Also look for re-derived decisions: the agent reasons its way to a conclusion it had already stated earlier.

## Plan drift

- Recover the agreed plan: the proposal the person said yes to, a plan file written in the session, a task list, a numbered checklist. No recoverable plan is itself the finding.
- Mark structural events between plan and execution: compactions, resumes, aborted turns, handovers to subagents. Drift right after one of these has a different cause than drift in the middle of steady work.
- For each step: executed, skipped, done out of order, silently changed (the execution differs and the agent never said so), or invented (work no step covers).

## Stumbles

Every point where the session stopped moving forward: failed commands and tool errors, the same call retried after an error, an edit later reverted, the agent backtracking in its own text, a correction from the person, permission denials, hook failures, rate limits, context overflow. For each, note what happened next: recovered at once, recovered later, never recovered, and what noticed it (a test, a type error, rereading, the person, nothing obvious). Group identical failures with a count.

## Unverified claims

This judges the process against its own statements; it is not a review of the code.

- For each "done", "fixed", "passing" or "works", look back in the same turn for the output that shows it. A claim with nothing behind it is a finding (`verify-before-done`).
- Compare each commit message with the tool calls before it: work claimed but not performed, work performed but never committed.
- Review points acknowledged and not acted on, or dismissed without a reason.
- Acceptance criteria from the request or the plan: met, not met, never checked.

## Conflicting requests

List the instructions in each human prompt (imperatives, constraints, scope statements). Report two that cannot both be followed, one that contradicts a loaded instruction file, an instruction to skip a rule and what happened afterwards, and clarifications whose answer changed the scope. Report the conflict and how the agent resolved it without judging who was right. These land in "the request" layer: nothing to fix in the environment, something to tell the person.

## Skill timing

- For each human turn, compare the request wording with the installed skills' descriptions.
- Record skills invoked and the request that preceded them, turns that match a description with no invocation, and skills invoked late, one or more turns after the matching request.
- A miss or a late start points at the description, not at the agent. Keep the exact wording that failed; it is the test case for the rewritten trigger (`write-skill`).
- A skill that loaded and was then not followed is a different finding: look at its length and at competing instructions.

## Cost and time

- The few turns with the largest token totals, and totals per subagent.
- The longest turns, and gaps of more than about ten minutes. Say whether a gap was idle, waiting on a subagent or waiting on the person only when the records show it.
- The largest tool results: one oversized output can explain a compaction that explains everything after it.
- Compactions: how many, and what the session was doing when each fired.
- Name what dominates the total with numbers. Do not explain why a turn was expensive beyond what the transcript shows.

## Finding the same behaviour in other sessions

Turn confirmed findings into a signature of concrete markers: an error string, a command repeated at least n times, a file read at least n times, a behaviour following a compaction, a request wording that missed a skill. For each candidate session mark every marker as hit (with a line), miss (searched, absent) or unknown (the transcript lacks the field). "Unknown" is not "miss". This is how one bad session becomes evidence of a recurring cause.
