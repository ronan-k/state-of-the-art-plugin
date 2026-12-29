---
name: pr-description
description: "Guidelines for pull request descriptions."
---

# Pull request descriptions

A reviewer reads the description before the diff. Write it for someone who was not in the conversation.

1. **Title**: what changes for the user or the system, under 70 characters, no ticket number alone.
2. **Why**: the problem, in two or three sentences, with the ticket link.
3. **What changed**: the behaviour, not the file list.
4. **How it was checked**: the commands run and what they showed; say what was not checked.
5. **Risk and rollback**: what could break and how to undo it. For a migration, say whether it can be reversed.

Keep it under a screen. Screenshots for anything visible.

## Out of scope
- The wording of individual commits: `commit-message`.
