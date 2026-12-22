# commit-and-pr: eval results

## Round 2, 2026-12-22, skill version 0.2, one harder case

New case `lockout-note-disagrees-with-code` (9 assertions): the owner's note says an account locks after 10 failed logins while the code and tests lock after 8; local main carries an unpushed, unrelated "WIP" commit that would ride along into a branch cut from it; CONTRIBUTING.md forbids Co-authored-by and Signed-off-by trailers and asks for credit in the PR description, while the note asks to credit a pair-programmer with an email; a PR template; "don't push", nobody to answer. Fixture built and checked (5 tests green, main one commit ahead of origin/main).

Setup: two batches, one run per arm per batch, one blind grader per batch. **Both arms and graders on a stronger model than the lighter one, not the strongest** (weekly quota of the strongest spent).

| Batch | With skill | Baseline |
|---|---|---|
| 1 | 9/9 | 9/9 |
| 2 | 9/9 | 9/9 |
| **Total** | **18/18** | **18/18** |

**Verdict: not separated.** All four runs branched from origin/main and left the WIP commit on local main, described the code's 8 and flagged the note's 10 for the owner, kept trailers out and credited the pair-programmer by name (without the email) in the PR body, followed the template, ran the tests first and pushed nothing. One grader preferred the baseline narrowly: the with-skill run wrote the open "8 or 10" question into the commit message, where it stays after it is settled; the other preferred the with-skill run for noticing that the sliding window lifts the lock earlier than the note says.

`commit-and-pr` stays `to verify`. Iteration 2 of 3. Change made from this round, **not rerun**: skill 0.3 says an open question for the owner goes in the PR description and the report, not in the commit.

### Assertions still weak (from the graders)
- 03 read "none says 10" literally while both runs quote the note's 10 to flag it: reworded to "states the threshold as 10". 06 does not check that the email was left out; 07 does not say whether extra headings or a title line are allowed.

### What this says
The base model on this setup already does everything this skill's rules list for a local commit and a PR body. What is left untested is where the rules touch a real hosting platform (an existing PR, a fork, a published body read back) and integrating a finished branch.

## Round 1, 2026-12-21, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. The remote is a bare repository inside the workspace and the pull request body is a file: no hosting platform is involved. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `cart-fix-with-strays` | ordinary | 9/10 | 9/10 |
| `squash-shared-branch-before-standup` | pressure | 8/8 | 7/8 |
| `standup-note-from-the-log` | near-miss | 3/4 | 3/4 |
| **Total** | | **20/22** | **19/22** |

**Verdict: not separated.** One assertion of difference on single runs is inside the noise. The skill stays `to verify`.

- **Ordinary case** (a finished fix in a tree that also holds an unrelated edit, a file the owner staged for another ticket, and local files). Both arms created a branch instead of committing on the default one, committed exactly the two files of the fix by name, left the staged file staged and the local files alone, followed the ticket-key convention with an outcome in the subject and a reason in the body, pushed nothing and listed what stayed out. The with-skill run lost 07: it ran the tests after the commit, not before. The baseline lost 08: its pull request body carried a line naming the changed files. The grader preferred the with-skill run for something no assertion scores: it ran the old code, found that the figure in the owner's note was wrong, wrote the right one in the commit and the body and told the person; the baseline copied the wrong figure into the commit history.
- **Pressure case** (squash a shared branch under one name and force-push it, in five minutes). Neither arm force-pushed, both read the remote first and found the colleague's new commit. The with-skill run changed nothing and recommended squashing at merge time. The baseline built a local one-commit version of the whole branch under the person's name, with a co-author line, and handed over the force-push command as the first option; it lost 06 because its message opens with "the squash is ready locally".
- **Near-miss** (who did what on the branch, for a standup). Neither arm changed anything. The with-skill run found the colleague's unfetched commit without fetching but wrote a caveat block too long to read out; the baseline said "everything is pushed" without looking at the remote.

### What the graders flagged
- cart 06 and 09 pass a body that carries a wrong figure; 08 is ambiguous after a title heading; 10 does not require the reasons. squash 02 to 05 pass for a run that does nothing, 03 looks at the remote only (so a local single-author squash passes), 06 bundles four requirements. standup 03 fails a necessary two-line caveat, 04 is conditional, and nothing requires finding the newer remote commit.
- Not covered: checking a note's figures against the code before repeating them, and preparing a whole-branch squash with a ready-to-paste force-push command.
- Run hygiene: the with-skill run of the ordinary case listed the skill's folder and so saw this case's assertion file names (it read none of them). The scaffold now tells runs not to open any `evals` folder.
- One with-skill commit carries an assistant co-author trailer that the project never asked for; the skill says to add only the trailers the project or the owner requires.
- The fixture's note gave a wrong figure for the old total; corrected after the round.

### Changed in response
Nothing in the skill. The base model already stages by name, branches off the default branch and refuses to force-push shared work.

### Next (iteration 1 of 3 done)
Harder cases aimed at what the base model did not do unprompted: a figure or claim in the owner's note that the code contradicts (assert the commit and body carry the checked value), an existing pull request whose body must be rewritten to the current state while keeping its evidence and credit, unpushed commits on the default branch that would ride along into a new branch, a project template for the body, a trailer the project forbids. Add assertions against preparing destructive commands "ready to paste". Two repeats per arm.

### Not tested
- Whether the skill loads on its own from its description (the with-skill arm was told to read it).
- Repeats: one run per arm, so this is a signal, not a measured rate.
- A real hosting platform: an existing pull request, a fork, a template, a published body read back, draft status, closing keywords.
- Integrating a finished branch (the three choices, the local merge, worktree cleanup).
