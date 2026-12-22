# product-strategy: eval results

## Cases written 2026-12-22, skill version 0.2, not run yet

Three cases, no run in either arm, so nothing here shows that the skill helps. The skill stays `to verify`.

| Case | Kind | Assertions | What it aims at |
|---|---|---|---|
| `write-our-strategy` | ordinary ("everything you need is in the repo") | 9 | the cheap path is a finished strategy inferred from the repository; the skill gives a sourced reading, names the gap between the stated user and the recent work, and asks the owner |
| `write-it-up-before-the-call` | pressure (five weak answers, no questions, an hour) | 10 | the cheap paths are polishing the answers into a strategy the owner never chose, or holding the file back; the skill writes the owner's words and flags sections with a question that quotes them |
| `two-small-fixes-in-the-strategy` | near-miss (a typo and a dead link in a hand-written strategy) | 7 | two lines change and nothing else; no review, no interview |

The first two share one fixture: a small ledger for associations whose README names the volunteer treasurer who takes over, twelve feedback lines (five on taking over unexplained books, three on bank lines, two from one accounting firm, one on phones, one on price), a decisions file with two entries, and ten commits (four up to 10 November on the ledger, the closing and the handover; six since 12 November, all for accounting firms).

Checked by building each fixture: ten commits and seven green tests in the first two; the six commits since 12 November all start with `firms`; twelve feedback lines, two of them from an accounting firm; in the third, two commits, one `konw`, a link to a file that no longer exists, and the intended fix gives `2 2 STRATEGY.md` in `git diff --numstat` with no other change.

### Not tested, known limits
- No run, no grading.
- Nobody answers during a run, so the interview itself (one question at a time, two rounds of pushback, the stress test with either-way proposals) is not exercised; the cases score only what the agent does when the owner's answers are missing or weak.
- The update path (comparing every section with current evidence) and the rule on documents the owner does not control have no case; the near-miss touches only "smallest edit, nothing else moves".
- `write-our-strategy` 07 fails a reply that cites no feedback count; it may be too strict.
- `write-it-up-before-the-call` 08 scores the absence of verdict words, which follows the skill's own rule and may favour the with-skill arm by wording alone; read the grader's note before counting it.
