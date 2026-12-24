# Auditing an instruction file

A normal retro starts from sessions and finds what hurt. A rule that does nothing never hurts, so it is never found, and every session keeps paying to read it. This audit starts from the file and asks of each rule whether it earned its place.

## Prepare

- Audit the file that actually holds the rules (follow an include or a symlink). Default to the project's always-loaded instruction file.
- Number the rules: each instruction, prohibition or pointer an agent is expected to act on. Headings, explanations and examples are not rules.
- Date each rule from the file's history. A session that ran before a rule existed says nothing about it. If the date is unclear, take the later one.
- One session is too few to show a rule never mattered. Read about a month of this repo's sessions.

## Evidence

From the sessions, per rule: where the agent's actions conformed to it, where it was needed (the work would have gone wrong without it, or the person or a check pushed the agent back toward it), where the rule itself caused friction, and where the work entered the rule's area at all. An agent that never touched the area neither followed nor ignored the rule.

From the repo: look for a test, lint rule, hook or CI step that enforces the same condition. Read the check; a similar name proves nothing. A check covering part of a rule enforces only that part. Only a check that fires before the work lands counts; one that someone must remember to run does not. Also verify each fact the rule states (a path, a command, a file) against the current tree.

## Verdicts

| Verdict | Meaning | Proposal |
|---|---|---|
| Mattered | a session followed it, needed it or was corrected toward it | keep; if its shape is mechanical, add the check and remove the rule as one change |
| Enforced by a check | a blocking check holds the same condition | remove the rule and name the check |
| Wrong today | a path, command or fact it states is false | correct it, or remove it if nothing needs it |
| No sign it mattered | sessions worked in its area after it was added and none needed it | remove |
| Not gradable | no session reached its area | keep and say so |

A correction made by the check itself shows the check working, not the rule; the verdict stays "enforced by a check".

**Never propose removing a guard against rare, far-reaching harm** (lost data, an exposed secret, a forced push, a publish by mistake) because a few weeks of sessions show no use. Such harm is rare by nature, so silence is not evidence.

## After the verdicts

Each proposal goes through the same bar, approval and one-commit-per-fix path as any retro finding. Before proposing a removal, search the sessions once more for a moment that shows the rule mattered: that is the check that could defeat it. The success signal of a removal is that later sessions do not show the mistake the rule guarded against.

Apply removals and corrections before other fixes. A rule this audit found stale or harmful should not steer the rest of the run while it waits to be deleted; if the person rejects the removal, it binds again.

Do not edit inside a block that another tool generates and rewrites (marked by start and end comment lines): the edit is lost at the next sync. Put an addition right after the block, and send a change to the block's content to that tool's source.

Report every rule's verdict, including those kept and those not gradable, so the person sees what was examined. Proposing nothing is a complete audit.
