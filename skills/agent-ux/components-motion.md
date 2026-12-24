# The nine choreographies, in plain words

Source: `components/kinetic/choreo.js` (2026-12-19), described here so the idea can be rebuilt in any stack (CSS, Web Animations, Motion, GSAP, native). Durations are the kit's reported values; treat them as a starting point.

Shared by all nine:
- **The four hooks.** `speak` (the sentence appears, key words first lit), `travel` (a key word reaches the thing it acts on), `pay` (money or value moves), `stamp` (the "done" mark lands on the receipt).
- **Tier decides the colour and the weight.** `read` is faint and dashed, `write` is solid and snaps, `costly` halts at a gate (see `components.md` section 4). The word stays readable ink; the underline or ring carries the tier colour.
- **Undo is the same animation reversed.** Record every animation so one reverse pass undoes any brand.
- **Reduced motion:** replace every move with a highlight on the target, the receipt appearing at once, and a text label ("Refunded 8 euros"). The state change stays visible; the travel is dropped.
- **Moods scale it** (`snap` about 0.55x time, `soft` about 1.5x with no bounce, `curt` about 0.5x with no overshoot).

## trace (base, the default)
- speak: words fade in one after another, about 70 ms apart, no movement.
- travel: the word stays put; a hairline is drawn from it to the target along a gentle curve, a dot runs along the line, and the target gets a ring. Afterwards the line retracts and fades; a costly target keeps its ring.
- pay: a straight line is drawn from the source to the destination, a small currency tick rises at the end, the line fades.
- stamp: the stamp is wiped in from left to right, slightly tilted.
- Feels like: a calm instrument. Nothing bounces.

## cartoon (bonk)
- speak: each word pops in with a squash, overshoots to 114 percent and settles, about 115 ms apart.
- travel: the word is thrown in an arc, stretches along its path, tilts, lands with impact stars; on write or costly the whole phone jolts (stronger for costly).
- pay: nine coins hop from the source to the destination, one after another, each giving the phone a tiny jolt; a burst of stars at the end.
- stamp: the stamp falls from large and tilted, squashes on landing, then the phone jolts and stars burst.
- Feels like: loud and playful. Keep the springy overshoot only for this brand, and never in `curt` or `soft` moods.

## ink (orvelle)
- speak: words are written left to right as if by pen, slightly blurred then sharp; each starts before the previous one finishes.
- travel: a thin thread is drawn slowly in a loop from the word to the target, like a pen; then the word is written again at the target in italic; the thread fades.
- pay: a long gold thread is drawn between source and destination (about 1.3 s), the receipt card gets a soft green halo, the thread fades.
- stamp: a slow (about 1.2 s) fade from blur to sharp, with a wax-seal feel.
- Feels like: handwriting at an atelier. Slow on purpose; the `snap` mood shortens it a lot.

## terminal (segfault)
- speak: each word is typed one character at a time in hard steps, no easing.
- travel: the word glitches at the source (red and blue offset ghosts, jitter, flicker, gone), then reappears at the target typed character by character with a block cursor.
- pay: a bracketed progress bar fills in ten steps next to the destination, then blinks.
- stamp: the stamp flickers on in hard steps, with a 2 px shift.
- Feels like: a console. All easing is stepped; nothing is smooth.

## print (overprint)
- speak: words land with a misregistered colour plate, a coloured offset shadow that snaps into register, about 95 ms apart.
- travel: the word is a paper cut-out slid flat across the table in a straight line with a small turn; on arrival a second ink plate lands slightly off and snaps in, and the target presses in a little.
- pay: four small tickets slide from the source to the destination, fanned at slight angles, and vanish.
- stamp: a rubber stamp hits tilted and large, shrinks to slightly under size, leaves a green ring, settles.
- Feels like: a print shop. Straight lines, flat shadows, one crisp thump.

## drift (fern)
- speak: words fade in from a blur, slowly (about 0.9 s each, 170 ms apart).
- travel: the word comes apart into seven petals that ride a breeze along curved, wavy paths to the target, then gather back into the word; the source dims slightly while they leave; a round ring blooms at the target.
- pay: six seeds drift from source to destination on wavy paths (about 1.5 s), then a ring blooms.
- stamp: the stamp fades in from a blur with a slow expanding ring (about 1.4 s).
- Feels like: unhurried and soft. The `curt` mood still shortens it; it does not become sharp.

## jelly (wobble)
- speak: words drop in and squash like gummies.
- travel: the word sinks into a small trampoline, bounces over on a high arc, lands with a squish and a hop, and candy bits splash out.
- pay: a gumball machine pops up and gumballs roll down a chute into the card.
- stamp: a round sticker is peeled off its backing (the backing flutters away), slapped on, then wobbles.
- Feels like: a toy. Springs overshoot by about 40 %, so keep it to brands that can afford play.

## flight (atlas)
- speak: the sentence flips in like a departures board.
- travel: the word taxis along a runway line, takes off on a dotted curve behind a tiny plane, and lands with runway lights running under the target.
- pay: a boarding pass slides up and its stub tears off along the perforation and flies to the card.
- stamp: a stamping tool comes down and leaves a dated, double-bordered visa stamp.
- Feels like: firm and precise, no wobble.

## playhead (lapcount)
- speak: the sentence is recorded on a timeline; a playhead crosses it at one speed, the voice is drawn behind it and each word lights when reached.
- travel: the key word is cut out of the recording as a coloured clip, drops onto the lane of its kind, slides along it and stops dead on a tick at its target. A costly clip stops at a marker, and so does the playhead, until the person approves.
- pay: once released, the playhead runs to the end while the money is drawn going from one side to the other.
- stamp: the playhead crosses the result once and leaves it printed.
- Feels like: a measuring instrument. One speed, no easing, no bounce. In voice mode, without a timeline, the clip carries the playhead across the stage.

## Rebuilding in another stack
1. Measure where the word is and where its target is; one layer on top holds every flying element, so nothing moves the layout.
2. Animate only transform and opacity (plus clip-path for write-on effects).
3. Make the four hooks swappable per brand, selected by data, never by `if (brand === ...)` inside components.
4. Keep a recorder of every animation so Undo can reverse it.
5. Test with `prefers-reduced-motion` on and judge the stills, not only the movie.
