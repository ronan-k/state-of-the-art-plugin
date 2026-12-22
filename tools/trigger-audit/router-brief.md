# Brief: route messages to skills

`descriptions.md` (next to this brief) lists 51 skills: a name and the description that says when to load it. `messages.tsv` has numbered messages that people typed to a coding agent (number, tab, message).

For each message decide, from the descriptions alone, which ONE skill should be loaded first, or `none` when no skill is needed (a trivial or unrelated task) or no description fits. If two descriptions both claim the message and you cannot tell which should win, still pick one and give the other as a runner-up.

Do not open any file other than this brief, descriptions.md and messages.tsv. Do not start other agents. Decide each message on its own.

Output: write a TSV (path given to you), one line per message, no header: `number`, `skill or none`, `runner-up skill or -` (only when it was a genuinely close call). Then reply with only the number of lines written.
