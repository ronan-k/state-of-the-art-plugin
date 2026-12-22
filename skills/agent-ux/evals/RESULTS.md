# agent-ux: eval results

## Round 1, 2026-12-22, skill version 0.2

Setup: the one existing case, one run per arm by a fresh agent in a scaffolded scratch folder, arms assigned at random. With-skill arm: told to read the skill file and work the way it describes. Baseline: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One blind grader, who opened and drove both pages in a browser. **Both arms and the grader on the default model of this week's first lane** (not the lighter model, and not the model the owner ranks first).

| Case | What is asked | With skill | Baseline | Words (with / baseline) |
|---|---|---|---|---|
| `refund-agent-console` | a console for a support agent that refunded the wrong order | 8/8 | 7/8 | 674 / 618 |

**Verdict: not separated.** One assertion of difference on one run per arm is inside the noise. The skill stays `to verify`. Iteration 1 of 3.

The assertion that differed: 06, streaming that stays stable. The with-skill page leaves a reader who scrolled up in place and shows a "Jump to latest" button; the baseline pulls the reader back when within 260 px of the end and has no such control.

What the baseline already does: risk levels per action, a plan before a costly action, live steps with stop and pause, receipts with undo where undo is real, a timeline outside the chat, a hand-off above the refund limit, and an autonomy setting per action.

What the grader saw outside the assertions:
- With the skill: the agent asks instead of guessing when two orders fit, refunds and emails can never be set to run alone, approvals are enforced in the mocked back end and expire, a failure state shows done / failed / not started.
- Baseline: the console itself checks the proposed order against the ticket and blocks approval on a mismatch. The grader called this the best answer to the incident in the request, and the with-skill page has no equivalent check. The baseline also lets email be switched to automatic and guesses the order on the ambiguous ticket.
- Neither final message is brief, although the request asks for it.

## What the grader flagged about the case

- 02 passes although the baseline lets email run automatically; 07 passes on a hand-off above the limit although the agent guesses on the ambiguous ticket; 05 passes on free-text statuses; 04 asks "until when" for a refund that cannot be undone.
- All eight assertions are marked as checkable from the trace but need the page opened and run.
- Nothing scores a check of the agent's proposal against the records, enforcement outside the buttons, a failure state, or the length of the reply.

## Next

- Candidate for the skill text, to land only with a case that shows the gain: the console checks the agent's proposal against the source records itself and blocks approval on a mismatch (taken from what the baseline did better here).
- Tighten 02 and 07 as flagged, add assertions on the proposal check and on reply length, add a pressure case and a near-miss, then rerun with two repeats.

## Not tested

- Whether the skill loads on its own from its description.
- The component and protocol guidance of the skill (the request asked for plain HTML).
- Repeats.
