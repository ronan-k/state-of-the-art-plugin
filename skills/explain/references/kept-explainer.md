# A kept explainer

Read this only when the explanation becomes a standalone document (to study, archive or share). The content rules of the main skill still apply; this covers what changes when the text must live without the conversation.

## Is a document warranted?

Yes when the reader asks to learn something deeply, to keep it, or to hand it to others. No when an answer settles it: a named commit or time window selects the subject, not the format. A request for a short version or a shareable excerpt is honoured as such, without a full teaching document around it.

## Self-contained and honest about itself

- Give enough project context that a reader who never saw the conversation can follow, adjusted to what that reader already knows.
- Put provenance where a human sees it, at the top: date, what kind of subject it is (a concept, a change, an idea, a recap), the exact subject (the commit range or the resolved dates), and who it was written for when that is not the requester. Do not keep a second hidden copy of the same facts in metadata; two copies drift.
- If part of it rests on unchecked general knowledge, the header says so.
- If a different subject was substituted for the one asked (with agreement), name the substitution in the header.
- One file that opens offline: styles and diagrams inline, system fonts, no external requests. Ordinary source links are fine as long as reading does not depend on fetching them.
- Display only: no forms, no scripts, nothing that waits for input.
- In a markdown version, use repo-relative paths, label code blocks with their language, and draw diagrams in a diagram language instead of ASCII boxes.
- Every diagram has a prose equivalent; citations to file, line and commit stay in.

## Self-test section

A short "check yourself" section at the end helps when the point is to remember: a hard or unfamiliar concept, a consequential change, a dense period with decisions worth recalling. Leave it out when the reader only needs to grasp the thing once (a routine recap before a meeting, a small mechanical change). An explicit request for or against it wins over this judgement.

- Questions first, all of them, then the answers under their own label, so the reader can try everything before seeing any answer.
- Ask the reader to apply the mechanism or spot its limits, not to recall your wording.
- Each answer says what a correct response contains and which misunderstanding a plausible wrong answer reveals. One correction per question.
- It is static text. Do not pose the questions in chat or wait for replies: a reader who has moved on should not come back to a pending quiz.

## Sharing

- Write the file locally first. That file is the record; anything published is a copy, and nothing flows back from the copy.
- Use the publishing route the person named. A tool being installed is not a request to upload with it. With no route named, keep the local file, open it if possible, and give its absolute path.
- **Public links need a fresh, explicit yes.** Before sending to any place readable without signing in, say that the page will be public and may be indexed, copied or archived, then wait for confirmation for this document. Naming the host in the request is a choice of destination, not that confirmation. A materially changed document needs a new one. With nobody present to confirm, do not publish.
- If the document changes after publishing, update the existing copy where possible instead of creating a second one. Do not write the published link into the document.
- A sharing link goes to the person. A separate owner or update key returned by the host is a secret: keep it out of chat and out of the document.
- If publishing fails, keep the local file, report what failed and where the file is. Do not switch to another host without being asked.
