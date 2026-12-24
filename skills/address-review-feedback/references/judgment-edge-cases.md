# Judgment edge cases

Read this when a finding targets instruction prose, an outdated location, or a deliberate design choice.

## Feedback on instruction prose (skills, prompts, rule files)

"Default to fixing" does not carry over to natural-language rules. A condition written in prose can always be made more specific, so a reviewer can raise a valid-looking edge case against any rule forever, and each patch dilutes the rule.

- If the rule's stated condition already decides the case, there is nothing to fix. Reply by quoting the condition.
- Fix only when the condition itself is wrong or missing (the goal, the done state, the safe direction on failure), or when the rule sits in a file the agent will not be reading at the moment it applies. The fix is "restate the condition" or "move it", never "add the case".
- A finding against text that an earlier review round added means the rule is stated wrong. On the second round against the same block, stop adding: delete the additions, restate the block as goal, done condition and safe direction, then check it still serves every path the additions served. Answer all the findings on that block from that single rewrite.
- A line added to instruction prose should be a testable constraint, counter a known default, or give a fact the reader cannot derive. Rationale alone does not earn a line.
- Ordinary code in the same change keeps the ordinary rules.

## Outdated comments

When the diff has shifted, the reported line may no longer hold the concern.

- Take a symbol or distinctive phrase from the comment and search the same file once.
- Found: judge it at the new location like any other item.
- Not found, and the comment describes code that was in place: not addressing, with the evidence ("searched this file for this symbol, absent").
- Not found, and the code seems to have moved to another file: ask the person. Picking the new location across the repository is a judgment call, not a search.

## Deliberate choice versus accident

Every fix changes behaviour, so "this changes behaviour" protects nothing. Protect a behaviour only when both hold:

1. A concrete artifact shows it was chosen: a comment stating it, a test asserting it, a rationale in the commit or change description, a guard that only makes sense as a decision.
2. Competent engineers could reasonably choose either way.

Renames, a pinpointed guard, dead code, an off-by-one, a missing null check and style never meet this bar: fix them. "This might be intentional" resolves to fixing, or to a short question in the thread, not to an escalation.

When both hold and every fact needed is in the repository and the thread, get a second independent opinion (`challenge-audit`) before taking the person's time. If it yields a clear lean within what you are allowed to do, apply it and say in the reply that the call was made autonomously, so the author can reverse it. Decisions that need authority (security, billing, data retention, a product call, merging or rewriting history) go to the person directly.

## Risk you cannot bound

Risk does not follow size: a one-line edit on a hot path or a thinly tested boundary can carry it. First try to bound it: read the callers, add a test and run it. Escalate only if material risk remains after that.
