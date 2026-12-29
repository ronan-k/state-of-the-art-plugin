# Tuning the description so the skill loads when it should, and only then

Read this when a skill does not trigger, triggers on a neighbour's work, or when you finish a skill and want its description checked. Do it after the body is stable: the description promises what the body delivers.

## 1. Build a query set

About twenty queries, half that should load the skill and half that should not.

- **Realistic and substantial.** Each is a message with detail and context, in varied lengths and registers, some casual or with typos. Short generic requests ("format this data") are poor on both sides: an agent handles a trivial request directly and loads nothing, so they measure the task's size, not the description.
- **Should-load half**: several phrasings of the same intent, cases where the user describes the symptom and never names the topic, an unusual but legitimate use, and a case where a neighbour also looks plausible but this skill should win.
- **Should-not-load half**: near-misses only. Same keywords with a different need, an adjacent domain, a request the neighbour named in "Out of scope" owns. Clearly unrelated queries always pass and tell you nothing.
- **Have the owner read the set** before running. A wrong label in the set produces a confidently wrong description.

## 2. Hold some back

Split the set, about three fifths to tune on and the rest held out, keeping the load and not-load proportions in both parts. Choose the final description on the held-out score. Tuning and choosing on the same queries yields a description that lists those queries.

## 3. Measure

For each query, start a fresh agent that sees the skill's name and description among the real neighbours' descriptions, send the query, and record whether it loaded the skill. Test in the library it will live in: a description that wins alone can lose next to a sibling with similar words. Repeat each query about three times and count a query as passed when the majority of runs behave as labelled. Use the model and runner the skill will actually be used with; triggering differs between them.

## 4. Revise

Look at the two failure lists separately.

- **Missed loads**: the description lacks the user's words for the situation. Add the situation or symptom, as a category. Say plainly that it applies even when the topic is not named.
- **False loads**: the description claims too much ground. Narrow the opening clause and name the neighbour that owns the excluded case.
- **Generalise.** Do not paste failed queries into the description; describe the kind of situation they share. Keep it a short paragraph, well inside the character limit.
- **When several rounds stall, change the structure**, not the adjectives: lead with a different situation, reorder, or cut a clause. Keep the history of tried descriptions and their scores so a round does not repeat an earlier one.
- **Check the outcome clause did not grow into a procedure** while you were adding triggers.

Five rounds is usually enough. If the held-out score will not rise, the cause is often outside the description: the skill's question overlaps a neighbour (fix the boundary in both skills), or the skill covers two questions (split it).

## 5. Record

Next to the skill's eval record: the query set, the before and after descriptions, tuning and held-out scores for each, the date and the model. Add any real session where the skill failed to load, or loaded wrongly, as a permanent query.
