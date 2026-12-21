# Writing a PR body a reviewer can decide from

Detail for section 3 of the main file. The host already shows the diff; the body exists for what the diff cannot show.

## 1. Build a scope map first

Before writing a word, read the complete commit list and the final diff against the base (three-dot, so only this branch's work shows), then write down three or four lines:

- **The umbrella outcome**: what is now different for someone using this. Derive it from the whole range. The latest commit, the branch name, the ticket title and the incident that started the work each describe one part, and a body that leads with one of them misreads the rest.
- **Outcome clusters and their material claims**: what became possible, what was fixed, what got riskier, which design decision the reviewer must judge. Drop fix-up commits; correct subjects the final diff has made stale.
- **Placement**: if this PR is one step of a larger piece of work, name the end goal, what landed before and what remains, using only what is already known. Write "none" otherwise. Do not invent a series, and do not leave a middle PR with no placement: a reviewer cannot get it from the diff.

Classify files by what they do at runtime, not by extension. A markdown or YAML file can be inert documentation or it can be agent instructions, configuration or deploy behaviour, and the second kind is a behaviour change.

If the umbrella is phrased as a mechanism ("now routes checks through X"), every later step inherits the mistake. Fix it here. A mechanism that is itself what the reader gets (an atomicity guarantee, an API contract) is an outcome and stays.

## 2. Size by decision cost

Decision cost is how much the reviewer still has to work out before approving. It is not line count: a five-line ranking or deploy change can need more explanation than a five-hundred-line rename.

- Trivial (typo, config, dependency bump): one or two sentences, no headings.
- Small but behavioural (bug fix): three to five sentences, the visible before and after first, the technical cause only if it helps judge risk.
- Medium: an opening, then only the sections that each answer one question the reviewer still has; call out design decisions.
- Large: the same plus a few design-decision callouts and a short test summary. Aim near a hundred lines. Many mechanisms go in one table, not one heading each. Large PRs need more selection, not more text.
- Performance work: before and after numbers in a table.

Uncertainty raises what must be said, not how long it is said. A small risky change gets a sharper opening, not an essay.

## 3. The opening

One idea in one or two sentences: what is now different and the gap it replaces. Test: a reviewer who does not know the project and stops there can say what the PR changes and why it has this shape. If the change only makes sense as a step toward something larger, that link is part of the one idea. Everything else (the rest of the arc, deferred scope, detail the diff supplies) goes in a short block right after. Past two sentences the opening is carrying a second idea.

If the body has headings, the opening sits under the first one, not orphaned above it.

## 4. The project's template comes first

Look for a PR template and contribution rules (repository root, `docs/`, the forge's dot-folder) before composing. Required headings, fields, order and checklists are the structure; treat the template as a minimum unless the project says template-only. The rules here decide what goes inside each permitted section.

## 5. Tracker references

A closing keyword is an action that closes a ticket on merge. Use one only when the PR fully resolves the item and you know the tracker's syntax. Partial, investigative or follow-up work gets a neutral related line on its own, away from words like "fixes" or "resolves" in the prose, and the ticket id is not scattered through the summary. When close-or-link is unclear, ask or link; never guess a close. When rewriting a body, keep the references already there.

## 6. Evidence

- Include evidence only when it changes confidence in a material claim, and state it as a result ("the retry test fails on the base and passes here"), not as "tests passed".
- A number needs its bounds: sample count and spread, workload, or the threshold it cleared. Without bounds, call it inconclusive or leave it out.
- Screenshots are for rendered UI a reviewer judges faster by seeing. Use the same route, viewport and data for a before and after pair. Take the before image from something that already exists (a supplied image, a deployed base); new UI has none. Never fabricate one by undoing the change in the browser.
- Text output (CLI, logs, API responses) goes in a code block, not a picture. Never label test output as a demo or a screenshot.
- Look at every image before publishing. If it shows a credential, a token or personal data, retake it with safe data or drop it; blurring and cropping are not enough.
- A visual change that ships without screenshots says why in one line. A check that could not be run (credentials, paid service, hardware) is named as not run. Missing visuals do not block the PR.
- Keep images out of the repository.

## 7. Forge traps

- A list item that starts with `#` and a number links to an unrelated issue. Write real references in full.
- Relative links to repository files resolve under the PR's own address and break. Use a full link pinned to the head commit.
- Passing the body through standard input or command substitution can publish an empty body while the tool still reports success. Write it to a file, pass the file, then read the published body back.
- After uploading images, check that no reference in the published body still points at a local path.

## 8. Audit before publishing

Check the draft against the written scope map, not against memory:

- Is the umbrella an outcome, and do the title and opening both express it, with peer outcomes at parity instead of one leading and the others as "also"?
- Is every claim the diff cannot establish present? Is anything the diff already shows restated? A list of changed files always is.
- Does each section answer a question the reviewer still has? Cut the ones that do not, except what the template requires.
- Are demonstrated results kept apart from assumptions, with mixed or negative results stated?
- Is deferred scope stated once?
- Does a rewrite keep existing evidence sections, tracker references and contributor credit?
