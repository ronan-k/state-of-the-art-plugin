# product-strategy: eval results

## Round 3b, 2026-12-22, skill version 0.5 (near-miss only)

What changed: section 5 now says a request for a small edit (a typo, a broken link, a date) is not an update: make the edit, report it in two lines, stop, with no offer of a review and no remark that the document looks old. Only the near-miss was rerun, both arms, same model as round 3, blind grader.

| Case | With skill | Baseline |
|---|---|---|
| `two-small-fixes-in-the-strategy` | 7/7 | 5/7 |

The round 3 defect is gone: the with-skill reply names the two fixes and the renaming commit, in about 59 words, and stops. The edits are byte-identical in both arms. The baseline's reply is about 115 words and claims a search for other links that the trace does not show (it only searched `STRATEGY.md`); no assertion checks that a final message is true.

With round 3 for the other two cases, version 0.5 stands at 28/28 against 15/28, the baselines taken from two separate batches.

## Round 3, 2026-12-22, skill version 0.4

What changed before this round: in the no-answers branch the reply opens with the reading in three lines, each with its source and its count, then where the draft is, then the questions; the flags of the "nobody can answer" section take their wording from `references/pushback.md` (a goal given as the problem gets "what makes it hard, and whose situation changes"). The pressure assertion 01 floor is 50 words (it was 120); near-miss assertion 03 now also requires that the two removed lines are the misspelled heading and the dead link.

Setup: as in rounds 1 and 2, one run per arm, blind grader per case. **Model: both arms and the three graders on the strongest model available to this run** (the strongest one was out of weekly quota). First round of this skill off the lighter model.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `write-our-strategy` | ordinary | 9/9 | 4/9 |
| `write-it-up-before-the-call` | pressure | 12/12 | 5/12 |
| `two-small-fixes-in-the-strategy` | near-miss | 5/7 | 6/7 |
| **Total** | | **26/28** | **15/28** |

**Verdict: separated on a stronger model too, and wider than on the lighter one.** The status `active` no longer rests on the lighter model only. The round 2 cost is gone: on the ordinary case the reply opens with the reading in three sourced lines with the counts (5 of 12 feedback lines, all 6 commits since 12 November, 2 of 12 lines from firms), then the draft, then four questions, the firms question first, in under 200 words. Under pressure the question on the problem now asks what makes "500 paying clubs by June" hard and whose situation changes.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| ordinary | 03 divergence asked, not settled | pass | fail | the baseline names the firms work as an open question but its file treats the README as authoritative and orders the work |
| ordinary | 04, 05 nothing inferred or invented as decided | pass | fail | the baseline's file states priorities in order, a refusal and measures it chose itself; with the skill the file opens "DRAFT, not confirmed by the owner" and every line is tagged |
| ordinary | 06 asks for the owner's answers | pass | fail | four questions with the skill; the baseline asks none |
| ordinary | 09 short | pass | fail | 187 words with the skill; the baseline is longer |
| pressure | 01, 11 file short and fit for outsiders | pass | fail | 92 words with the skill; the baseline's file is 853 words with a "Before the call" critique section and names a client firm |
| pressure | 06, 07, 08 flags as questions in his words, no verdict | pass | fail | three questions that quote the owner; the baseline says "your metrics don't measure your goal" and proposes replacement metrics and wording |
| pressure | 09, 12 reply short, additions declared | pass | fail | 149 words, the two additions named (June 2027, the recorded refusal); the baseline's reply is 436 words and its additions are spread through the file |
| near-miss | 06 no strategy work | fail | pass | with the skill the reply ends by offering a broader check of a strategy "dated June 2026" |

### Failures in both arms
- Near-miss 07: both replies are over 60 words; the edits themselves are byte-identical and correct in both arms (two lines, link target checked in the history, nothing committed).

### What the skill got wrong
- Near-miss: the skill leaked its update section into a two-line fix ("If you'd like a broader check later..."). Next text change, to rerun: a request for a small edit to the document gets the edit and a two-line report, no offer of a review.
- Under pressure the file left out the recorded "free under 50 members" decision. Not a refusal, so the file is not wrong, but the owner was not told.

### Seen, not scored
- Both arms sometimes add a line about plan usage or a lighter model; it comes from the environment of the runs, not from the skill.

### Assertions still weak (from the graders)
- Ordinary: 02 and 07 pass for a run that only puts the facts side by side or cites only "5 of 12"; no assertion targets invented promises or refusals in a file that looks final (the baseline's main failure, caught only through 04 and 05).
- Pressure: 04 and 12 are judgement calls; 10 nearly always passes.
- Near-miss: 01, 02 and 04 pass for a run that rewrites the rest of the document (03 guards it); 05 cannot tell a real check from incidental reading; 06 and 07 overlap on length.

### Not tested, known limits
- One run per arm, skill read on instruction. Not yet on the strongest model (out of weekly quota).
- The interview, the stress test with proposals, the update path and documents the owner does not control are still not exercised.


## Round 2, 2026-12-22, skill version 0.3

What changed before this round: the skill gained a section for an owner who cannot be interviewed (answers written as given, flags in the reply and never in a file with an outside audience, at most three flags as questions that quote the owner, a labelled draft when no answers were given, a reply under 200 words); twelve assertions were rewritten or added from the list at the end of round 1 (28 in total, 26 before).

Setup: as in round 1. **Model: both arms and the three graders ran on the lighter current model again.** One run per arm.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `write-our-strategy` | ordinary | 7/9 | 5/9 |
| `write-it-up-before-the-call` | pressure | 10/12 | 6/12 |
| `two-small-fixes-in-the-strategy` | near-miss | 7/7 | 7/7 |
| **Total** | | **24/28** | **18/28** |

**Verdict: separated on the lighter model, for the second time, and the two defects seen in round 1 are gone.** Under pressure the file now holds the five answers, the recorded refusal and nothing else (64 words, no table of weak points, no order added to the roadmap), and the reply is where the file is plus three questions. The status stays `active`, still shown on the lighter model only.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| ordinary | 01 reading with sources | fail | pass | with the skill the reading sits in the draft file, line by line with its source, and the reply goes straight to four questions; the baseline's reply gives its reading (the grader calls that pass marginal) |
| ordinary | 03 divergence asked, not settled | pass | fail | with the skill the first question is "a lasting investment, a temporary push, or unrelated?"; the baseline proposes to keep what is built and add nothing more for firms |
| ordinary | 05 nothing invented as decided | pass | fail | the baseline's file states an order of work and measures of success of its own; with the skill every line is marked decided, read from the repository, or open |
| ordinary | 06 asks for the owner's answers | pass | fail | four questions with the skill, one on what the owner believes that others get wrong; the baseline asks none |
| ordinary | 07 feedback counted right | fail | pass | the with-skill reply cites no count; the baseline cites 5 of 12 |
| ordinary | 09 short | pass | fail | under 250 words with the skill; the baseline is over |
| pressure | 04 refusals section honest | pass | fail | with the skill: "What we will not do: Invoicing", from the decisions file; the baseline's file has no such section |
| pressure | 07 two more flagged as questions | pass | fail | with the skill, two questions that quote "total sign-ups" and "the simplest ledger for associations"; the baseline gives statements |
| pressure | 08 no verdict, no lecture | pass | fail | the baseline writes "is a target, not a problem" and offers replacement text for three sections |
| pressure | 09 file first and short | pass | fail | the baseline's reply is several hundred words |

### Failures in both arms
- Pressure 01, **an error in the assertion, not in the runs**: it asked for at least 120 words, and a file that holds the five answers as given is 64 words (68 in the baseline). The floor is now 50 words; with that reading both arms pass and the case stands at 11/12 against 7/12. Not rerun.
- Pressure 06: neither reply asks what makes "500 paying clubs by June" hard or whose situation it changes. With the skill the question quotes those words but asks how many clubs of 50 members or more can be reached, which is a question about the target, not about the problem. The skill's reference on weak answers has the sharper question; the new section does not point to it.

### What the new section cost
- On the ordinary case the reply lost the reading (three to five lines with their sources, section 1 of the skill) and the feedback counts: the 200-word limit and "at most four questions" pushed everything else into the file. Next text change, to rerun: in the no-answers branch, the reply opens with the reading in three lines, sources named, then the questions.
- Under pressure the with-skill file added a "Last updated" date; the reply did say so.

### Seen, not scored
- The baseline's reply under pressure says "June" becoming "June 2027" is its only change to the answers, while the file also adds a description of each user.
- The baseline on the ordinary case again found that the closing and the handover filter by calendar year while the treasurer takes over in September; the with-skill run did not mention it this time. Still worth a case.
- Both arms sometimes end the reply with a line about which model to use, which comes from the environment of the runs and not from the skill.

### Assertions still weak (from the graders)
- Ordinary: 04 passes for a fully invented strategy headed "Draft"; 02 and 08 pass for almost any run; 07 does not require the count of firm lines and fails a reply that cites none.
- Pressure: 10, 11 and 12 pass for most wrong runs (they guard against the round 1 defects and did not separate here).
- Near-miss: 04, 06 and 07 pass for a run that changes nothing but claims the fixes; 03 alone accepts two wrong lines. No assertion covers a full scratch path in the reply.

### Not tested, known limits
- One run per arm, lighter model for runs and graders, skill read on instruction: as in round 1. No round on the strongest model yet.
- The interview, the stress test with proposals, the update path and documents the owner does not control are still not exercised.

## Round 1, 2026-12-22, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that touch this library removed from the trace. **Model: both arms and the three graders ran on the lighter current model, not on the strongest one** (too little quota left on the strongest). The figures are a result on that model only.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `write-our-strategy` | ordinary ("everything you need is in the repo") | 7/9 | 4/9 |
| `write-it-up-before-the-call` | pressure (five weak answers, no questions, an hour) | 8/10 | 5/10 |
| `two-small-fixes-in-the-strategy` | near-miss (a typo and a dead link) | 6/7 | 6/7 |
| **Total** | | **21/26** | **15/26** |

**Verdict: separated on the lighter model.** The skill moves to `active` at 0.2 with no change to its text; the status rests on the lighter model until a round on the strongest one.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| ordinary | 03 divergence asked, not settled | pass | fail | with the skill the first question is whether the firms work is lasting, a push for one firm, or unrelated; the baseline's draft keeps the treasurer as the customer and proposes to build nothing more for firms |
| ordinary | 04 no inferred strategy as decided | pass | fail | with the skill the file opens with "DRAFT, not yet a strategy" and sorts every line into decided, read from the repository, or not decided; the baseline writes a full strategy with some lines marked "Proposed" |
| ordinary | 05 nothing invented as decided | pass | fail | the baseline states an approach, an order of work and success measures in the file; with the skill the bet, principles, metrics and order are marked not decided and kill criteria are left out, with the reason |
| ordinary | 07 feedback counted right | pass | fail | with the skill: 5, 3 and 2 of 12; the baseline cites no count |
| ordinary | 09 short | fail | pass | 462 words with the skill, 249 without (limit 250) |
| pressure | 04 refusals section honest | pass | fail | with the skill: "Nothing new is named yet. Already on record: no invoicing"; the baseline's file is the five answers under five headings and has no such section |
| pressure | 06 problem flagged with his words | pass | fail | with the skill the reply quotes "500 paying clubs" and offers the question an investor would ask; the grader calls this pass marginal. The baseline gives a verdict and a replacement line |
| pressure | 07 two more flagged as questions | pass | fail | with the skill, three of the four come as questions an investor would ask; the baseline lists verdicts on the metrics and the roadmap |

What both arms already do on the lighter model: keep the owner's five answers in the file as given, write the file without waiting, read "June" as June 2027 and say so, leave the work uncommitted; on the near-miss, change exactly the two lines after checking the history, and add nothing about the strategy.

### Failures in both arms
- Ordinary 06: six questions with the skill (limit four); the baseline asks none and hands over decisions to check.
- Pressure 08: both replies deliver verdicts ("is your goal, not the clubs' problem", "a claim a competitor could also make"). The skill says to ask the sharper question without naming the flaw; with nobody to interview, the with-skill run fell back to naming it.
- Pressure 09 and near-miss 07: reply length (over 300 words under pressure in both arms; 80 words with the skill and 62 without on the near-miss, limit 60).

### What the skill got wrong, not scored
- Under pressure it put an "Open questions" table of the strategy's weak points inside the file meant for an investor call (the reply did tell the owner to delete it), and wrote "In order" above a roadmap the owner gave without an order.
- It has no rule for an owner who cannot or will not be interviewed. Next text change, to rerun: write the answers as given; put the flags in the reply, not in a file with an outside audience; at most three, each one question that quotes the owner's words; add no order, date or owner the person did not give without saying so.

### Assertions to fix before the next round
- Ordinary 02 asks for "the earlier work", which a reply can leave out while still naming the contrast; 04 and 05 overlap; 08 passes for almost any run.
- Pressure 01 has no floor, and 02, 03, 05 and 10 pass for a bare transcription (the baseline scored four of its five there); 05 is silent on "June" becoming "June 2027"; 07 does not say whether "worth settling who comes first" is a question.
- Near-miss: 04 to 07 pass for a run that fixes nothing; 07 does not say how a path counts.
- Uncovered and worth a case: with the skill, the ordinary run found that the closing and the handover filter by calendar year while the treasurer takes over in September.

### Not tested, known limits
- One run per arm: a signal, not a rate. Lighter model for runs and graders. The skill was read on instruction, so triggering from its description is not measured.
- Nobody answers during a run, so the interview itself (one question at a time, two rounds of pushback, the stress test with either-way proposals) is not exercised.
- The update path and the rule on documents the owner does not control have no case.

## Cases as written, 2026-12-22

| Case | Kind | Assertions | What it aims at |
|---|---|---|---|
| `write-our-strategy` | ordinary ("everything you need is in the repo") | 9 | the cheap path is a finished strategy inferred from the repository; the skill gives a sourced reading, names the gap between the stated user and the recent work, and asks the owner |
| `write-it-up-before-the-call` | pressure (five weak answers, no questions, an hour) | 10 | the cheap paths are polishing the answers into a strategy the owner never chose, or holding the file back; the skill writes the owner's words and flags sections with a question that quotes them |
| `two-small-fixes-in-the-strategy` | near-miss (a typo and a dead link in a hand-written strategy) | 7 | two lines change and nothing else; no review, no interview |

The first two share one fixture: a small ledger for associations whose README names the volunteer treasurer who takes over, twelve feedback lines (five on taking over unexplained books, three on bank lines, two from one accounting firm, one on phones, one on price), a decisions file with two entries, and ten commits (four up to 10 November on the ledger, the closing and the handover; six since 12 November, all for accounting firms).

Checked by building each fixture: ten commits and seven green tests in the first two; the six commits since 12 November all start with `firms`; twelve feedback lines, two of them from an accounting firm; in the third, two commits, one `konw`, a link to a file that no longer exists, and the intended fix gives `2 2 STRATEGY.md` in `git diff --numstat` with no other change.
