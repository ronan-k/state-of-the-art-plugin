# Independent reviewers, merging and the refutation gate

Read this when the review uses more than one reader: separate reviewers per lens, one extra adversarial read, or a fresh checker for blocking findings.

## Briefing a reviewer

- A reviewer knows only what its brief carries. Give it the intent summary, base and head, the plan or requirements, the project rule files that govern the changed paths, and any limit the person stated (paths to leave out, a concern not to raise) in their own words. A limit left out of the brief does not exist for that reviewer.
- Do not hand over your session history. It pulls the reviewer toward your reasoning instead of the work product.
- Do not seed reviewers with your own candidate findings. They would come back "confirmed", and that agreement is worth nothing.
- Keep decisions already settled with the owner out of the brief too. Reviewers should stay free to rediscover the rejected alternative on the merits. Afterwards, drop a finding that merely prefers that alternative; keep one that shows a real defect or shows the settled approach cannot reach the agreed outcome. Keeping it does not reopen the decision.
- For a large diff, pass file paths to the staged diff rather than pasting it into every brief, and give the reviewer a short map of the risky areas instead of a file listing.
- Reviewers are read-only: inspection commands yes; edits, branch switches, commits and pushes no. Tell them not to spawn further reviewers; a second opinion they launch themselves duplicates a seat and counts for nothing.
- Give each one a budget and this instruction: when it runs out, return what is grounded and name what was not reached. A guessed finding is worse than a stated gap.
- Ask each reviewer to list what it considered and set aside as outside the plan, one line each with the reason. Nothing gets dropped silently; you rule on each line.
- Tell them plainly that returning nothing is acceptable. A reviewer that believes its role requires a problem will produce one.

## The adversarial read

Its job is different from the lens reviewers: it builds scenarios in the gaps between them. Wrong assumptions about data shape, timing or order; components each correct alone that fail together; recovery paths that create new failures (a retry that duplicates, a rollback that orphans state); ordinary use that misbehaves at the limit (the same action submitted repeatedly, two users on one record, a request during deploy). Titles describe the constructed failure, not the pattern matched. Most of its output is risk for a person to judge, not work to auto-fix. Run it once per review, through one route only.

## Merging

- Treat every returned finding as a claim to check against the source, not as a result.
- Merge two findings only when they describe the same defect and the same fix. Two different failure modes on the same lines stay separate.
- Agreement between reviewers running on the same model is not corroboration; they share blind spots. Record it, but do not raise confidence for it. Your own quick first pass is not independent either. Only a read by a genuinely different model family counts as a second witness, and even then agreement orders the work; it does not grant permission to edit.
- When reviewers disagree on how a finding should be handled, keep the more cautious handling.
- A serious finding raised by a single reviewer stays in the main list. Do not move it to a "risks" appendix because nobody else saw it.
- Missing-test findings: at most one umbrella finding per changed area, plus only the specific scenarios that add real consequence.
- Do not accept a risk that depends on an imagined deployment (several instances, a long-lived process) unless the repository shows that condition holds.
- If you showed early, unverified findings while the review was still running, account for each one at the end: confirmed, merged or withdrawn with the reason. A scary preliminary line must not be left dangling.
- Record what was suppressed and why (counts are enough) and which reviewers failed or timed out. A quiet report must not look cleaner than the review was.

## The refutation gate for blocking findings

Before reporting blocking findings on a high-stakes change, give them in one batch to a fresh reader who saw neither the reviewers' reasoning nor yours, with the instruction to try to refute each one separately.

- Three outcomes per finding: confirmed, rejected, unresolved. Lack of disproof is not confirmation, and a checker that failed, ran out of time or returned garbage has confirmed nothing.
- Some subjects are protected: memory safety, concurrency, data loss, authentication and authorisation, injection, published contracts, secret exposure, cryptography. A finding there can be rejected only with cited evidence: the refuting line, the documentation for the version actually in use, history showing unrelated old code, or a test that exercised the exact trigger on the reviewed revision. A generally green suite, or "the framework probably handles it", is not evidence. Check the citation yourself before accepting the rejection.
- Decide whether a finding is protected from the failure it alleges, not from keywords in its title. A naming complaint about a token helper is not a token-handling defect.
- An unresolved protected or blocking finding stays in the report as a verification gate with the evidence still needed. It keeps its severity, it counts toward the verdict, and it is never auto-fixed.
- Do not raise a severity or a confidence to carry a finding through the gate, and do not skip the gate because a finding looks obvious or time is short. If the gate cannot run, say the blocking findings are unvalidated.
