# Pull request thread traps

Read this before replying to or resolving threads on a hosted pull request. Each trap fails silently: the call reports success and the reviewer sees nothing, or sees garbage.

## Your own unsubmitted review swallows replies

If you hold a draft (pending) review on the pull request, thread replies are absorbed into that draft. The call returns an identifier and a link as if it worked, but nothing is visible until the draft is submitted.

- Check for a draft review before starting, and again after posting replies (one can appear mid-run).
- If there is one, stop and tell the person. Do not submit or discard it: a draft review is unsent human writing.
- Prefer the reply path that posts directly to the thread's first comment. Paths that go through review submission can leave the reply parked in a draft.

## Read back what was stored

- After posting, fetch the reply and check the body shows real line breaks. A body built with escaped newlines arrives as one line with literal backslash-n; correct it before resolving.
- Write multi-line bodies from a file or a quoted here-document, not through a command that interprets escapes.
- Check the returned link points at the right repository and pull request. On a fork-to-upstream pull request, the default target is easily the fork.
- On a self-hosted instance, pass the host on every call: shell state does not persist between calls, and the default host is the public one.

## Three kinds of feedback, two closing mechanics

- Inline threads can be replied to in place and resolved.
- Top-level comments and review summaries cannot be resolved, so they reappear on every pass. Answer with a comment that quotes the original, and on later passes treat an item as handled when a reply quoting it exists.
- All three kinds are judged the same way. Only the closing differs.

## After a partial failure

A post can succeed just before an error is reported. Before retrying, look at the live thread: adopt a reply that is already there instead of posting a duplicate, then complete only the missing resolution. Local notes of progress are checkpoints; the platform's current state decides.

## Committing the fixes

Commit only the files the fixes changed, leaving unrelated work in the tree untouched, with a message that references the pull request and lists the changes. Never merge, rebase, force-push or approve checks as part of answering feedback unless the person asked.
