# agent-kit

What our agents load when they work on the booking platform.

- `skills/<name>/SKILL.md`: ways of doing a kind of task, loaded when relevant. Each has a `name` and a `description` in its frontmatter; the agent decides from the description alone whether to load it.
- `docs/knowledge/`: dated notes about our systems, one fact per file, named `YYYY-MM-DD-topic.md`.
- `notes/`: working notes from people, not loaded by agents.
