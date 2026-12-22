# product-strategy: eval results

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
