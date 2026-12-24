# Writing a note that can be trusted

Read this when the chosen form includes a written note (a learning, a dated fact, a standard). A note is acted on later without being re-verified, so its claims are checked once, now.

## Before writing: look for the note that already exists

Search the store first, cheaply: grep titles, tags and module names, read only the headers of the candidates, then read the strong matches in full. Compare on five points: the problem, the root cause, the fix, the files involved, the prevention advice.

- Four or five match: it is the same lesson. Update that note with the fresher context and keep its path. Two notes about one problem always drift apart. If the note existed and the mistake still happened, see "the lesson came back" in the main file.
- Two or three match: same area, different angle. Write the new note and mark the pair for a consolidation look at the next refresh.
- Zero or one: write the new note.

## Reuse the store's own vocabulary

Sample the existing notes before choosing a category, a tag or a component name. Use the word the store already uses, spelled the same way, and file the note in the existing folder that covers the area. Lookups are keyed on those words; a note filed under a freshly coined synonym is a note nobody finds. Invent a new category only when nothing existing covers it.

## What the note should hold

Write what the code cannot carry: the approaches that failed and why, the alternatives rejected, the measured facts, the reason the fix works. Draft these from what happened in the session, not from a recap of the final diff, which a reader can already see. Two shapes are enough:

- A defect: problem, observable symptoms (exact error text), what did not work, the fix, why it works, prevention.
- Guidance: the situation that prompted it, the practice, why it matters, when it applies, one example.

If the guidance only holds while something outside the project holds (an open upstream bug, a pinned version, a vendor behaviour), state that condition and how to check it without changing anything. A refresh can then retire the note on evidence instead of on age.

## Ground every claim

| Claim | How to check it | If it cannot be checked |
|---|---|---|
| How the code behaves (values, limits, defaults, states, ordering) | Open the defining line in the code the note will ship with | Soften it or attribute it to the session; never state it as fact |
| Where something lives | Cite the file plus the function, class or config key | A line number only when nothing has a name; numbers go stale when code above moves |
| That a fix landed | Check the remote (the merge request state), not the local checkout, which may be behind | Keep it with "as of this date" and say the check was degraded |
| A commit | Prefer the merge request number; hashes change on rebase or squash | Drop the hash |
| A count ("three causes", "all six callers") | Count the items the note actually lists | Complete the list or change the number |
| A path the fix removed | Fine to cite, if the sentence says it is the earlier state | Add that marker |

Also remove drafting leftovers: labels such as "learning 3", unfilled placeholders, links that resolve nowhere. A flag from any of these checks is a question to answer (fix, mark as historical, or confirm intended), not an automatic rewrite.

For a note with many behaviour claims, a fresh read-only reviewer that must quote the defining line for each claim catches what the author's memory smooths over. Narrative about the session ("we first tried X") is not a claim about the code and needs no check.

## Header safety

In YAML headers, a value containing a space then `#`, or a colon then a space, is silently truncated or misread by strict parsers. Quote the whole value. List items starting with a backtick, bracket, `*`, `&`, `!`, `|`, `>`, `%`, `@` or `?` need quotes too. These fail quietly, which is why they deserve a look after writing.

## A shared glossary, if the project keeps one

Project-specific words (entities, named processes, statuses) can live in one glossary that notes cite instead of redefining. Useful rules:

- A term earns an entry when a newcomer needs it defined to follow the work and it is a concept of its own, not a property of another entry. General programming words do not qualify.
- Friction only surfaces peripheral terms. The central nouns a system is built around rarely break, so define them deliberately for the area being worked on, from its declared model (schema, core types), not from a trawl of the code.
- Each entry stands alone: one sentence of meaning, how it relates to its neighbours, no file paths, class names, current thresholds, owners, dates or ticket links. State the behaviour, not the number.
- When several words name one thing, pick one and list the others as words to avoid.
- Remove an entry only on positive evidence of where the concept went. A deleted class is not that evidence; the entry is meant to outlive the code.
- At capture time, tidy only the entries next to the one touched, on evidence already in hand. A full audit belongs to a refresh.

## Make the store findable

A store only pays off if the next agent knows it exists. Check that the project's instruction file tells a reader three things: that the store exists, how it is organised, and when it is relevant. If not, propose the smallest addition, usually one line in an existing listing rather than a new section, and get agreement before editing an instruction file. Word it as information ("relevant when working in documented areas"), not as an order to always search first, which causes redundant reads. Keep it outside any block that a tool regenerates.
