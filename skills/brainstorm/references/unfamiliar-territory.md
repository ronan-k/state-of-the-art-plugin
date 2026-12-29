# When the person does not know the territory

Interviewing assumes the person can evaluate what you ask. On ground they do not know (a field, a subsystem they never touched), that fails quietly: you get guesses and record them as requirements. Two tools fix it. Neither replaces the conversation.

## The names they lack

**When:** the opening request describes the thing in everyday or roundabout words, and its field has established names the request never uses ("find the customers who look like our best ones" is lookalike modelling). Judge only the opening request. If the request or the project's glossary already uses the terms, or you cannot tell whether a gap exists, skip it.

**What:** in your first reply, before any question, give the few terms that would change what gets built. One is enough when only one would. For each:
- the term and its plain meaning in one sentence
- the words of their request it names, quoted back
- what knowing it lets them ask for, written as a request they could now make
- one real project, paper or system that uses it, only if you opened the page in this session and it is what you say it is. A search result listing is not opening it. No confirmed example, no example; no web access, say once that examples were not checked.

Add two or three neighbouring fields that solved the same problem under other names when they really exist, with what carries over and where the analogy breaks. Never invent one to reach a count.

This is vocabulary, not a proposal: their own thinking still comes before your ideas. A term they say is not what they mean is dropped. If the terms reveal the work is bigger than you sized it, step up a size; never step down on this basis. Where the project already has its own label for the concept, show both and use the project's label in the description.

## The decision map

**When:** they say they lack working knowledge ("I know nothing about X", "I don't know what I should be asking"), or two answers in a row show they cannot weigh a question's substance. Someone who understands the options and has not picked needs the normal interview; mapping for an undecided expert is the failure. When the signal is ambiguous, keep interviewing.

**Scope:** only the unfamiliar territory. They remain the authority on their own problem, users and priorities, so those questions carry on as usual.

**Offer it, once per territory, as its own question:** map the decisions first so they choose rather than guess, or keep going with questions while you fill gaps with defaults recorded as assumptions. Never drift into teaching unasked. If declined, do not offer again for that territory. With nobody there to answer, treat it as declined.

**Ground it before writing it.** For a part of their project, read it; do not map their code from general knowledge. For an outside field, research it; anything from memory alone is labelled unverified. While reading, look for what bites silently: wrong-by-default data, conventions the code enforces and no document states, and earlier attempts that were abandoned (the reason one died is usually the trap).

**Shape:** three to seven items in chat, four lines each at most; longer means you started teaching. Each is a decision they will face or a hazard that constrains one:
- what it is, in their words; define any unavoidable term and say what knowing it lets them decide
- why it matters for this piece of work, tied to something they said
- for a decision: two to four options you would defend if picked, one clause each on the trade-off, and your default. An option you already ruled out goes in the "why it matters" line, not in the menu
- a hazard gets no options and no default; it states what it changes

Every item must end in something they will decide, delegate or defer. Anything else is trivia; cut it. A question the project or the sources already answer is not a decision: show it with its answer and where you found it, so nothing is closed out of sight. Order by how much the answer changes the shape of the result. Do not pad to seven.

**Coming back:** ask once which items they want to walk through; the rest take your default, recorded as a named assumption. Walk the chosen ones one per message, now as menus (after the map, options recall what was just shown instead of steering). If they want to really learn one, offer `explain` and carry on with the default meanwhile.
