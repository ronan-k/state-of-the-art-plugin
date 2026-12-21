# Scope checkpoint and settled decisions

Two habits that stop a plan from being aimed at the wrong thing, or from reopening what the person already closed.

## Decisions carried in from the conversation

Classify each one by whether it was examined, not by how sure the person sounded.

- **Settled**: an alternative, a trade-off or a risk was on the table and the person chose with it in view. Two strengths: they chose between options shown to them, or you proposed with the trade-off shown and they agreed.
- **Directive**: they asserted a choice nobody examined ("build it with X"). Not settled yet. It gets exactly one challenge, backed by what research found, and the outcome is written in the plan. After that, no later step reopens it.
- **Inferred**: something you proposed or assumed and they never engaged with. Ordinary planning input. Never label your own unexamined proposal as their decision, and never promote a passing "sounds good" to a deliberate choice.

Write a settled decision on its entry in the plan so a reader without the conversation gets all three parts: the decision, what it was chosen over, and the one-line reason. An entry that cannot name the rejected alternative was not settled; treat it as a directive.

When research contradicts a settled decision, act by severity:

- Nothing found: proceed, say nothing.
- Workable but not the best: proceed as settled and attach a visible conflict note to that decision.
- Cannot work (infeasible, builds the wrong thing, destroys data): stop and report it. Do not resolve it quietly in either direction.

A settled label never hides a defect: a real bug inside a settled approach keeps its full weight. When you brief a research or review agent, pass settled decisions as facts with their rejected alternatives so nobody re-surveys them, leave out the argument for them (it anchors), and tell the agent to report evidence that one cannot work.

## The scope checkpoint

Research is the expensive step, so confirm the aim before it. This applies to a durable plan started from a bare request. When an approved design already exists, the "what" is confirmed; run the checkpoint later, just before writing, and only on the how-level choices the design did not make (full design or a subset, adjacent refactors in or out, how far tests reach).

First sort privately into three piles: what the person **stated**, what you **inferred** to fill gaps, what you are leaving **out**. The inferred pile is where you are most likely wrong.

Then show a short message, in your own words, not the request repeated back:

1. **The problem**, one or two sentences: what is wrong or wanted, for whom, and what will be true when it is done. If they never said why, say what you inferred.
2. **The scope**: what the plan targets and what it does not.
3. **Carried forward**: one line per settled decision. These are statements, not questions.
4. **Call-outs**: only the calls another reasonable planner might have made differently and that are cheap to change now. Omit the heading when there are none.

Rules that keep it useful:

- Name each decision by its effect on what the person gets ("a rerun cannot charge an invoice twice"), not by its mechanism ("idempotency keys").
- Leave out anything they cannot judge without reading code, and everything the plan itself will produce: task lists, file paths, estimates, number of pull requests.
- The more context you hold, the more you must compress. A bigger scope means naming decisions at a higher level, not adding lines.
- Resolve any question that has no safe default before showing the message; never show it with open questions beside it.
- A revision is not a confirmation. After any change, show the revised message and wait for an explicit yes. If the same call-out is revised twice, ask whether to proceed or keep discussing.
- Skip the wait only for a small, low-ambiguity plan with no call-outs, and still say in one line that you are proceeding and why.
- If the reply shows the work is bigger than a plan, a simple fix, or really a bug hunt, stop and point to `brainstorm`, direct execution or `debug`. Do not argue.

## When nobody can confirm

In an unattended run there is no one to answer. Do the private sort anyway, and when the plan is written put every inferred item under a labelled **Assumptions** heading. Do not let an unconfirmed bet read like a requirement or a decision: a reviewer must be able to find and question it. Stated items become requirements, left-out items become scope boundaries, settled decisions keep their own entries.
