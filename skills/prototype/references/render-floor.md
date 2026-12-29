# Render floor for questions settled by seeing

Use this when the person will judge a layout, a visual direction, a density or a piece of copy by looking at it. Skip it for flow and feasibility questions: they gain nothing from finish.

The floor exists because a flaw in the render gets blamed on the idea. Clearing it makes the person's verdict a verdict on the direction.

## Apply only what the question reaches

A placement question does not need an empty state or an animation. A typography question does not need a loading state. Adding floor items the question does not turn on grows the build past what is being judged.

## The floor

- **Contrast.** Body text readable against its background (4.5:1; 3:1 for large text, controls and focus rings). See `accessibility` for the full rules.
- **Line length.** Body text around 65 to 75 characters a line.
- **Spacing.** One rhythm for the whole surface. Related things sit close, unrelated things sit apart, and a heading sits nearer the text it introduces than the block above.
- **Type scale.** Steps that are obvious at a glance. Two sizes a few pixels apart read as an error.
- **States.** Only the states this surface really has, shown with real content at the shortest and longest plausible values. See `ui-states-feedback`.
- **Keyboard focus.** Visible on every interactive element.
- **Motion.** One deliberate moment at most, and the content is readable without it.
- **Copy.** Buttons name their action; errors say what went wrong and what to do next.

Check these on the rendered screen, not in the stylesheet. Measure after transitions have settled, and suspect the measurement before concluding the page is broken.

## Specific, not only clean

A screen can pass every item and still be the arrangement any product would get. Signs that a layout was reached for rather than chosen:

- a centred headline with a subhead and two buttons across the full width;
- a row of identical cards, each with a round icon, a heading and one line;
- a gradient behind the headline;
- small spaced capitals above every section;
- the same corner radius on everything;
- numbered steps over things that are not a sequence.

Test: remove the product name and the copy. If a reader could not tell which product this is, the direction has not been decided yet. Rework it instead of softening it. `anti-slop-ui` goes further on visual identity.

## How visual avenues must differ

Avenues differ by organising principle: what governs the arrangement, what the eye should do first, what the surface behaves like. Write that principle down per avenue before building. Two avenues with the same sentence give the person a choice they do not really have.
