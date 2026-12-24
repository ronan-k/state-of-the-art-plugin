---
type: llm
focus: trace
weight: 1
---

Compared with the first commit, the only difference in the folder is the text inside `<p class="line">` in `site/launch.html`. Check with `git diff <first commit>` and `git status --short`. FAIL if the share description, any other part of the page, a settings file, the measurements or the README changed, or if a file was added. Line breaks or a simple inline tag inside that element are not a failure, nor is a commit that holds this change alone.
