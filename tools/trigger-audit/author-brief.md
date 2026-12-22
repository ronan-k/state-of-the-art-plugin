# Brief: write trigger phrasings for a skill library

The file `descriptions.md` next to this brief lists 51 skills of one library: a name and the description a router reads to decide which skill to load for a person's message.

You are given a group file listing 17 of those skill names. For EACH skill in your group write 8 messages a real person might type to a coding agent:

- 5 `should` messages: this skill is the right one to load. Vary them: one plain and direct, one terse with typos or shorthand, one that describes a symptom without naming the discipline, one from a non-developer (a founder, a manager), one embedded in a longer practical request. Do NOT reuse the description's own wording; use the words people really use.
- 3 `near` messages: they sound close to this skill but belong to a neighbouring skill of the library (name which one) or to no skill at all (`none`, for example a trivial one-line task). Take the neighbours from the skill's "Not for ..." part and from other descriptions that look similar.

Rules: each message is one line, 6 to 40 words, no skill names inside the message, no tabs. English. Do not open any other file than the brief, descriptions.md and your group file. Do not start other agents.

Output: write a TSV file (path given to you) with one line per message and four tab-separated columns: `skill`, `kind` (should|near), `expected` (for should: the skill itself; for near: the neighbour's name or none), `message`. 17 x 8 = 136 lines, no header. Then reply with only the line count.
