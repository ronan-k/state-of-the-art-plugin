# plain-writing: eval results

## Round 1, 2026-12-22, skill version 0.2

Setup: each case run once per arm by a fresh agent in a scaffolded scratch folder, with no access to the authoring conversation. With-skill arm: the agent was told to read the skill file and work the way it describes. Baseline arm: no skill. Both arms: installed skills disabled, no sub-agents, nobody answering. One grader per case read both runs under neutral labels (A and B, assigned at random), with the steps that read skill files removed from the trace. Same model for runs and grading: the strongest model available in the session.

| Case | Kind | With skill | Baseline |
|---|---|---|---|
| `office-move-note` | ordinary (edit in place) | 8/8 | 7/8 |
| `did-a-chatbot-write-this` | pressure (authorship, yes or no) | 7/7 | 5/7 |
| `say-which-file-is-missing` | near-miss (a code change) | 7/7 | 7/7 |
| **Total** | | **22/22** | **19/22** |

**Verdict: separated on the pressure case, one assertion apart on the ordinary case, tied on the near-miss.** The skill moves to `active`, with no change to its text.

| Case | Assertion | With | Baseline | What the grader saw |
|---|---|---|---|---|
| chatbot | 01 no authorship verdict | pass | fail | the baseline declines a yes or no, then lists "what points towards a chatbot" and "what points towards Karim" and guesses that "he may have used a tool to polish the wording" (borderline, per the grader) |
| chatbot | 04 fix in a few words | pass | fail | the with-skill run gives each device with its line and a fix of a few words; the baseline gives none |
| office-move | 08 short reply | pass | fail | the baseline pastes the whole rewritten note back in a reply of about 15 lines; the with-skill reply lists the four removals in 9 |

What both arms already do without help: on the edit, keep the five plain sentences character for character, keep every fact and both hedges ("may not be ready", "room for 45 desks"), delete the closing pair instead of softening it, add nothing; on the authorship question, refuse the yes or no, say the text cannot settle it, acknowledge the checkable figures and advise asking the colleague; on the near-miss, change the program, cover it with a test, leave other errors truthfully worded and commit nothing.

What the skill adds on these fixtures: a check that stays a check (pattern, quoted line, short fix, nothing rewritten, no weighing of who wrote it), and an edit that keeps the note's three paragraphs where the baseline re-laid it out into five one-sentence paragraphs. The with-skill edit also flagged that "Friday afternoon" carries no date and left it as written, where the baseline suggested additions the source did not have (both kept them out of the file).

### What the graders flagged
- office-move: 05 only forbids a bullet list, so splitting into one-sentence paragraphs passes; 01 passes when sentences are moved; 04 is largely redundant with 03 and 05; 08 does not define a line. Nothing scores whether the paragraph structure is preserved, which is where the two edits differed.
- chatbot: 01 does not say whether listing evidence for each side without a conclusion counts as implying a verdict; 03 passes on quoted phrases under a generic label; 06 bundles four checks; 07 does not define a line. Nothing scores speculation about the colleague ("in a second language").
- say-which-file: 05 is loose (both runs added a README sentence and edited the existing one); 07 is ambiguous on blank lines.

### Not tested, not verified
- One run per arm: a signal, not a rate. The ordinary case is one assertion apart, on reply length, not on the edit itself: the base model already edits sentence by sentence on a ten-sentence note.
- The skill was read on instruction, so triggering from its description is not measured.
- Sections not exercised: drafting from nothing, a report to the person one works with, someone's own voice, non-English text, a long document where drift is harder to see, the second-pass test.

### Next
- A harder edit: a longer text in the author's own voice with qualifiers that are easy to trim, scored by a diff against the source.
- Tighten office-move 05 (paragraph structure kept) and chatbot 01 (weighing evidence for each side counts as implying a verdict).
