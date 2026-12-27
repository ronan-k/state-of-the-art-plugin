# The story format (`story.js`)

`story.js` exports `PARTS` (the outline shown in the left tree) and `CHAPTERS` (the
chapters that are built). Every text is `L(en, fr)`; plain strings are shown as they
are in both languages (fine for product names and tool names).

Contents: 1. Parts. 2. Chapter. 3. The grid. 4. Entities. 5. Zones. 6. Links.
7. Scenes. 8. Flows. 9. Info card. 10. Colour meanings. 11. Layout recipes.

## 1. Parts

```js
export const PARTS = [
  { title: L('01. The big picture', "01. Vue d'ensemble"), tone: 'poppy', items: [
    { id: 'question-journey', title: L('How a question travels', "Le parcours d'une question") },
    { id: 'one-core', title: L('One core, many teams', 'Un socle, plusieurs équipes') }, // no data yet: shown as "soon"
  ] },
];
export const CHAPTERS = [questionJourney]; // order = reading order; "Next chapter" follows it
```

`tone` colours the folder icon. An item whose `id` has no chapter in `CHAPTERS` is
listed as "soon". The progress bar counts built chapters.

## 2. Chapter

| Field | What |
|---|---|
| `id` | Used in the address: `#/<id>/<scene>` |
| `title`, `sub` | Title and one line under it |
| `status` | Optional tag next to the title, for example `L('Proposal', 'Proposition')` |
| `source` | Shown under the stage as "Source: ..." Name the documents |
| `points` | 3 to 6 key points (right column) |
| `pointsAt` | For each point, the scene number (1-based) where it gets ticked |
| `stats` | Counters above the stage: `[{ id, label }]`. Scenes set values |
| `legend` | `[[kind, text]]` for the dot kinds used in this chapter |
| `zones`, `entities`, `links` | The picture (below) |
| `steps` | The scenes (below) |

## 3. The grid

Positions are grid units, not pixels. `x` runs down-right on screen, `y` runs
down-left, `h` (height) is in pixels. The projection is `P(x, y, z) = [(x - y) * 40,
(x + y) * 20 - z]`. Practical meaning:

- Same `y`, growing `x`: a row going down-right. Use it for the main path.
- Smaller `y`: further back (top right of the screen). Use it for stores and side
  services above the main path.
- Objects 2 to 3 units apart read well. The camera fits whatever is visible, so the
  absolute numbers do not matter, only the spacing.

## 4. Entities

```js
{ id: 'helper', x: 5.4, y: 8, w: 2, d: 2, h: 40, tone: 'poppy', icon: 'bolt',
  label: L('Expense helper', 'Assistant frais'), sub: L('model + read-only tools', 'modèle, lecture seule'),
  labelAt: [-40, 0] }
```

| Type | Fields | Use for |
|---|---|---|
| block (default) | `w`, `d` (grid units, default 1.4), `h` (px, default 34), `tone`, `icon` | Services, apps, gates, queues |
| `type: 'db'` | `r` (radius, default 0.5), `h` (default 22), `count` (stacked discs), `tone` | Stores, indexes, databases |
| `type: 'crowd'` | `w`, `d`, `people` | Users, a team |

Sizes that work: main actor `w 2, d 2, h 40-44`; normal service `1.3-1.6`, `h 26-34`;
small channel or app `1 x 1, h 20`; gate `w 1.1, d 1.8, h 30`; store `db r 0.56, h 20,
count 2`; crowd `1.7 x 1.9, people 6`.

Labels (the white pill with a shadow):

- Default: below the front corner. `labelPos: 'top'` puts it above the object (use it
  for back-row objects and for crowds).
- `labelAt: [dx, dy]` moves it in screen pixels. This is the main knob to fix overlaps.
- `sub` is the grey second line. Keep it under ~28 characters; the French one too.

Icons (`icon`): `shield`, `bolt`, `chat`, `cards`, `check`, `ticket`, `globe`, `spark`,
`window`, `book`, `cog`, `list`, `mail`, `scale`, `lock`, `user`, `doc`, `clock`,
`folder`. On an `ink` block the icon is drawn white.

## 5. Zones

A dashed floor area with its name written flat along one edge.

```js
{ id: 'z-svc', x0: 3.9, y0: 6.5, x1: 7.0, y1: 9.6, tone: 'poppy', label: L('Helper service', 'Service assistant'), labelFrom: 0.4 }
```

The name runs along the lower-left edge by default; `labelEdge: 'left'` puts it along
the upper-left edge. `labelFrom` slides it along the edge. Keep zones about 0.5 unit
larger than the objects inside, so the name does not run under a block.

## 6. Links

```js
{ id: 'app-helper', pts: [[2.78, 8], [4.32, 8]] }                       // one arrow
{ id: 'helper-book', pts: [[6.3, 6.92], [6.3, 3.26]], both: true, dashed: true } // read both ways
```

`pts` is a polyline in grid units (add middle points for an elbow). `dashed` for
"reads from" or "optional", `both` for an arrow at each end, `arrow: false` for none.

**Where a link starts and ends.** A block covers `x - w/2 .. x + w/2` and
`y - d/2 .. y + d/2`. Start a link 0.08 past the edge it leaves and stop it 0.08 before
the edge it reaches (example: helper `x 5.4, w 2` covers 4.4 to 6.4, so the link from
the app ends at 4.32 and the link out starts at 6.48). For a `db` reached from the
front, stop about `r + 0.1` past its centre (book at `y 2.6`, `r 0.56`: stop at 3.26).
If an arrowhead is hidden behind a block, pull the end back a little.

## 7. Scenes (`steps`)

| Field | What |
|---|---|
| `short` | Name under the number in the scene bar (1 to 3 words) |
| `tag` | Small chip in capitals: `CONTEXT`, `DESIGN`, `ROUTE 1`, `CODE GATE`... |
| `title` | The scene's one idea, as a sentence |
| `body` | 1 or 2 short paragraphs (`<b>` allowed) |
| `note` | Optional "Worth noting" box: one sentence that matters |
| `fresh` | "New in this scene": what appeared |
| `add`, `remove` | Ids of entities, zones and links to show or hide. Visibility builds up scene after scene |
| `spot` | Ids that get the red focus tile. Default: what this scene added |
| `view` | Optional ids the camera frames (zoom on a part). Default: everything visible |
| `stats` | Values for the chapter's counters, kept for the next scenes |
| `card` | Optional info card on the stage (section 9) |
| `loop` | Loop length in ms (the flows set a minimum anyway) |
| `flows` | The moving dots (section 8) |

## 8. Flows

```js
flows: [
  { kind: 'req', label: L('question', 'question'), legs: ['u-app', 'app-helper'], speed: 130 },
  { kind: 'data', label: L('card', 'fiche'), at: 1500, legs: ['helper-cards', { hold: 300 }, '-helper-cards'], speed: 110 },
  { kind: 'ok', label: L('answer', 'réponse'), at: 2200, legs: ['-app-helper', '-u-app'] },
]
```

- `legs`: link ids in order. `'-id'` runs that link backwards. `{ hold: ms }` waits
  (the dot pulses).
- `at`: start time in ms. `speed`: px per second (45 slow, 100-140 normal).
- `count` and `gap`: several dots one after the other. Only the first gets the label.
- `label`: the small tag that rides on the dot. One or two words.

Timing tip: let the request arrive before the answer leaves (`at` of the answer =
time of the request's legs + a short pause).

## 9. Info card

```js
card: {
  icon: 'cards', wide: false, at: 'bl',
  title: L('One policy card', 'Une fiche règle'),
  caption: L('Invented example', 'Exemple inventé'),
  rows: [
    [L('Rule', 'Règle'), L('allowed after 22:00', 'autorisé après 22 h')],
    [L('Route', 'Route'), L('answer', 'répondre'), 'ok'],   // green row
    [L('No answer', 'Pas de réponse'), L('nothing sent', 'rien envoyé'), 'warn'], // amber row
    [L('"Can I claim this taxi?"', '« Puis-je déclarer ce taxi ? »')],          // one item = full-width quote
  ],
}
```

The card goes in the freest corner by itself (`at` is only the first try) and the
camera widens until it covers nothing. `wide: true` for longer rows. Keep 3 to 5 rows.

## 10. Colour meanings

Keep these steady, so a colour means the same thing in every chapter.

| Tone | Meaning |
|---|---|
| `poppy` (accent colour) | The main actor of the project (the agent, the helper) and its zone |
| `steel` | Channels and the apps people use |
| `violet` | Knowledge and stores |
| `amber` | Tickets, requests, queues, other teams' systems |
| `ink` (dark) | Code gates, controls, security |
| `green` | Results, yes, success |
| `mist` (light grey) | Neutral things, background zones |

| Dot kind | Meaning |
|---|---|
| `req` (red) | A question or request going in |
| `data` (violet) | Knowledge being read |
| `ok` (green) | An answer, a yes, a pass |
| `draft` (blue) | A draft or preview |
| `ticket` (amber) | A ticket or a write to another system |

## 11. Layout recipes

- **Main path:** users (crowd) at `x 0`, channel or app at `x 2.2`, main actor at
  `x 5-8`, the next system 3 to 4 units further, all at the same `y`.
- **Things the actor reads:** above it at `y` 2 to 4.6, each with a vertical dashed
  `both` link from the actor's back edge.
- **A gate between two objects:** an `ink` block on the path, `w 1.1, d 1.8`. Hide the
  direct link (`remove`) and show the two halves through the gate.
- **Zoom on one part:** `view: ['id1', 'id2']` frames only those; the rest stays drawn.
- **Too crowded:** split the chapter, or remove objects that the scene does not need
  (`remove`), or move a label with `labelAt` before moving objects.
