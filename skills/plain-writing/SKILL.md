---
name: plain-writing
description: "Use when writing, rewriting or checking prose that people will read (a message, an email, a PR body, docs, a report, a post, a skill) so it reads plainly on the first read, carries no machine-writing tells, and keeps every source fact: lead with the point, short concrete sentences, no filler, no hype, no tricolons, no fake contrasts. Not for structure, argument and delivery of a document (challenge-audit), explaining a technical subject (explain) nor visual identity of an interface (anti-slop-ui)."
---

Version 0.2 · Updated 2026-12-22 · Status: active · Next review: 2027-01-20

# Plain writing: say it once, plainly, first

Readers decide in a sentence whether a text respects their time. Machine-flavoured prose loses them fast: inflated openings, everything in threes, "not X, but Y" for things nobody claimed, a summary of what was just said. Plain writing keeps the facts and drops the performance.

Two goals hold together. A text with no tells that the reader still has to decode has failed. So has a plain text that changed a fact or how sure a claim is.

## 1. Before writing

- Who reads it, what do they already know, and what must they do or decide after reading?
- What is the one point? If you cannot say it in a sentence, you are not ready to write.
- **Which job is it?** Drafting, editing a draft, or checking one. An instruction about a draft asks for an edit. A question about it ("does this sound generated?") asks for a check: name each pattern, quote the line, give the fix in a few words, and rewrite nothing.
- **Whose voice?** In a report to the person you work with, write for a teammate who knows the domain and did not watch the work. In a file other people will keep, stay neutral, match the idiom of the surrounding document, and leave out first person. In someone's own text, their voice stays (section 4).

## 2. Rules that do most of the work

- **Lead with the point**: the answer, the decision, the ask, in the first sentence. Then the reason, then the background.
- **One idea per sentence, in concrete words.** Concrete nouns and active verbs. Length is a poor test: a long sentence the reader gets on the first pass stays, and a short one they must decode goes.
- **State the mechanism where a feeling stands.** "Sync is seamless" says nothing; "an edit made offline uploads when the phone reconnects" can be checked. If you do not have the fact, cut the sentence.
- **Try moving the sentence.** If it could be pasted into another project's document unchanged, it carries no fact about this one.
- **Numbers and names instead of adjectives**: "cut load time from 4 s to 1.2 s", not "significantly faster".
- **Name who does the verb when the source says who.** Keep the passive when the actor is unknown or irrelevant; guessing an actor invents a fact.
- **One name per thing.** Repeating a term is precision. Alternating synonyms makes the reader wonder whether there are two things.
- **Cut** throat-clearing ("It's worth noting that"), hedges stacked on hedges, intensifiers (truly, incredibly), and closing summaries of what the reader just read. An intensifier stays when it changes the claim: "explicitly set" differs from a default.
- **Use the reader's words**, not internal jargon or labels invented during the work. Replace a label with the action or consequence it stands for.
- **Write for a reader with nothing else open.** Explain an identifier they have not met, or say what it means for them. Keep exact identifiers, paths, commands and thresholds as they are.
- **Do not compress into shorthand.** Dropped articles, arrows and private abbreviations make the reader decode. Fragments stay where the format expects them: table cells, commit subjects, changelog lines.
- **Lists only for real lists** (parallel items, steps). Not to chop an argument into fragments.
- **Keep every fact and its certainty**: rewriting for style must never drop a number, a caveat, a name or a date, nor turn "may" into "will".
- Match the language and register the reader uses.

## 3. Tells to remove

Inflated openers ("In today's fast-paced world"), groups of three by reflex, "not just X, but Y" and "it's not X, it's Y" against claims nobody made, rhetorical questions answered at once, "delve", "tapestry", "landscape", "robust", "seamless", "leverage" used as decoration, emoji as bullets in serious text, every paragraph ending in a neat moral, bold scattered over half the words, em dashes used as all-purpose glue.

Less obvious ones: a trailing "-ing" clause that explains why the fact matters, unnamed authorities ("studies show"), long verbs where "is" or "has" would do ("serves as"), a row of dramatic fragments, a colon used as a drum roll, praise or a greeting before the answer and an offer of more help after it, an account of the steps you took, bare counts of work done. The full catalogue with fixes is in [references/tells.md](references/tells.md).

- **Density decides.** One device is a choice. Treat a passage as a finding when three or more different tells appear in it, or when one keeps coming back across passages.
- **Do not flag** quoted text, titles of cited works, code, a term the field uses with one exact meaning, a real correction, a scope or safety notice, or a single short sentence placed for emphasis.
- **Delete a stock phrase; do not soften it.** A milder version of "Hope this helps" is still filler. If the phrase wrapped a request or a fact, keep that part in plain words.
- **Do not swap one tell for another.** A semicolon in place of every em dash keeps the same rhythm; use a full stop or a comma.
- **Non-English text**: apply the rules of section 2. The word lists are English and do not transfer.
- **Never say whether a model wrote a text.** Tells show habits. They do not prove authorship, and the claim accuses a writer on evidence that cannot settle it.

## 4. Editing text that already exists

The costly mistake in an edit is silent change to sentences that were fine, so these are firm.

- **Decide sentence by sentence before rewriting anything.** A sentence that breaks no rule comes back exactly as written, even when its neighbour is rewritten. In a failing sentence, change only the failing span.
- **Test with a second pass.** Running the same edit on your output should change nothing. If it would, the first pass rewrote by taste.
- **Watch for drift** before returning: a synonym swapped in, a tense or voice changed, a qualifier trimmed ("has room for 45 desks" is a weaker claim than "has 45 desks"), two sentences merged. Compare with the source and undo every change no rule required.
- **Leave alone** code blocks, quoted text, frontmatter, link targets, identifiers, and wording a format or the requester fixes, unless that content is what you were asked to fix.
- **Expand only from what the source states.** If a full sentence would need a guess (the actor, the cause, the tense, how certain the claim is, what an abbreviation stands for), keep the source's words.
- **In someone's own writing**, stop at splitting sentences and restoring actors, and keep their word choice.
- Return the text. Write the file in place only when asked, and keep any note about what changed outside the text.

## 5. Check

Read it as the target reader, once, fast. Mark every place you slowed down or skimmed; fix those. Then compare against the source: same facts, same caveats, same degree of certainty, nothing added that was not there.

## Success criterion

The target reader gets the point from the first sentence, finishes without skimming, and no fact from the source was lost, invented or made more certain. In an edit, every sentence that was already plain is unchanged.

## Out of scope

- Structure, argument quality and fit for the audience: `challenge-audit`. Technical explanations: `explain`.
- Interface visual identity: `anti-slop-ui`. Interface microcopy for forms: `forms-ux`.
- What a commit message or pull request body must contain: `commit-and-pr`. What a skill file must contain: `write-skill`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
