# Writing scenes people understand

The viewer is a colleague who has five minutes and no context. Every rule below comes
from feedback on the first explainer.

## Words

- It is a **story**: parts, chapters, scenes. Never lesson, course, learn, beginner,
  "you'll learn", minutes or difficulty levels.
- Plain, short sentences. One idea per sentence. No jargon that the sources do not use;
  if a technical word is needed, say what it does the first time.
- No em dashes in the texts. Use a colon or a full stop.
- English and French for every text. Write the French as French, not word for word.
  French is longer: keep labels and `sub` lines short in both.

## One idea per scene

- The scene title says the idea as a sentence: "Gate 1: code checks who is asking".
- Two short paragraphs at most. If you need a third, it is two scenes.
- The picture shows the same idea: the scene adds only what that idea needs, and the
  dots move along exactly the path the text describes.
- Detail that could confuse a first reader goes to a deeper chapter ("X up close"),
  not into the overview. A scene that tries to show four checks at once misleads.

## Concrete, with a real example

- Explain with one real-looking example every time: a real card, a real preview, a real
  phrasing of a question. Invent the example (no real names, no ticket rows, no user
  questions copied from logs) and say "invented example" in the card caption when it
  could be mistaken for real data.
- Numbers only when the source has them. Say where they come from in the source line.

## Facts only

- Each chapter's `source` names the documents it comes from.
- Not decided yet: write "to confirm", or tag the whole chapter with `status`
  ("Proposal", "Target agreed, not built yet").
- A chapter about someone's work (an agent, a component) says what it does well, in
  plain sentences. Review findings and open problems stay in the review documents, not
  on the page. No "(said on ...)" or "not checked" notes on the page: where a fact comes
  from goes in the source line.
- Roles, not names: "the agent developer", "the tech lead", "the sponsor".

## Scene checklist

- [ ] Title = one idea, as a sentence
- [ ] At most two short paragraphs, both languages
- [ ] Adds 1 to 3 objects, and the dots show the idea moving
- [ ] `fresh` lists what appeared
- [ ] A `note` only if one sentence really matters
- [ ] An info card only if it makes the idea concrete (an example, the rules, the result)
