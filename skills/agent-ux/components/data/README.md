# Data

Content laid out so it is read at a glance: titles and marks, lists, tables, weeks. Every framed part takes the
brand's frame, head strip, title and foot from the anatomy tokens.

```js
import '../data/index.js';
```

### Which one, when

| You need | Use |
|---|---|
| A short table to read, with a total | `vg-table` |
| Sorting, selecting, hundreds of rows | `vg-data-table` (genui) |
| A list a person ticks | `vg-check-list` |
| Written steps or points, only read | `vg-list` (controls) |
| Pills that narrow a list | `vg-filter-pills` (controls) |
| A list the agent keeps up to date while it works | `vg-checklist-artifact` |
| Where a thing stands (cut, stitched, sent) | `vg-chevron-steps` |
| What an agent is doing, step by step | `vg-steps`, `vg-run-track` |
| A value that changes now and then | `vg-figure` |
| A number that counts or rolls | `vg-number` (motion), alone or in the slot of `vg-figure` |
| A line that opens on more | `vg-disclosure` |
| The opening motion only | `vg-collapse` (motion) |
| Tags a person adds and removes | `vg-tag-input` (inputs) |


## `<vg-page-title>`

The top of a page. The accented words rise a beat after the rest, on a stroke of the marker. The slot takes an action or two.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `heading` | string |  | The title: "Tomorrow, the site visit" |
| `accent` | string |  | The words of the title that carry it: "site visit" |
| `kicker` | string |  | The line above, in small capitals: "Tuesday 22 December" |
| `lede` | string |  | One line under the title |
| `size` | string | `page` | page \| section |
| `level` | number |  | Heading level, 1 to 4 (0: 1 for a page, 2 for a section) |
| `intro` | boolean |  | Play the arrival when it comes on screen |

| Method | What it does |
|---|---|
| `play()` | Plays the arrival again |

## `<vg-rule>`

A line that means something. A labelled bar is a note for a screen reader, a bare line a separator.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `kind` | string | `solid` | solid \| thick \| dotted \| bar |
| `label` | string |  | Words on the line, or at the head of a bar |
| `tone` | string | `info` | alert \| ok \| info \| warn (for a bar) |
| `intro` | boolean |  | Draw the line when it comes on screen |
| `labels` | object |  | { alert?: string, ok?: string, info?: string, warn?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Method | What it does |
|---|---|
| `play()` | Draws the line again |

For an alert that arrives, closes or needs an answer, use a message: this one is part of the text.

## `<vg-tag>`

One or two words that sort a thing. Each kind has its own shape, so colour is never alone in saying it.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | The words: "Main course" |
| `kind` | string | `info` | category \| info \| warning \| uncertain \| status \| source |
| `tone` | string | `neutral` | For a status: neutral \| ok \| warn \| fail \| busy |
| `icon` | string |  | Icon before the words; a warning and a source have one already |
| `href` | string |  | Where the tag leads |
| `removable` | boolean |  | Offer a × that takes it away |
| `labels` | object |  | { remove?: string, notCertain?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-tag-remove` | `{ label }` | The × is pressed; the tag then shrinks out and leaves the page. Cancelable. |

| Key | What it does |
|---|---|
| Tab | Goes to the link or the × |

## `<vg-mark-text>`

A sentence with some words marked. The first occurrence of each phrase is taken; marks never overlap.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `text` | string |  | The whole sentence |
| `marks` | array |  | The words to mark: "by Friday", or [{ text, kind?: 'highlight'\|'struck'\|'halo' }] |
| `intro` | boolean |  | Draw the marks when they come on screen; otherwise they are simply there |
| `delay` | number |  | Milliseconds to wait before the first mark is drawn |

| Method | What it does |
|---|---|
| `play()` | Draws the marks again, one after the other |

## `<vg-check-list>`

Things to tick, by sections that fold. The component updates its own `groups` (or `items`) after each tick; prevent `vg-check` to refuse one.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | Title of the list |
| `kicker` | string |  | Small capitals on the top strip: "Saturday market" |
| `groups` | array |  | [{ id, label, closed?, items: [{ id, label, amount?, note?, done?, fresh? }] }]: `amount` is set in bold, `note` says where a line comes from, `fresh` tints a line the assistant just wrote |
| `items` | array |  | [{ id, label, amount?, note?, done?, fresh? }]: a list without sections |
| `clearable` | boolean |  | Offer to take the ticked lines away |
| `clearLabel` (`clear-label`) | string |  | Words of that button. Empty: "Remove what is ticked", in the language of the page. |
| `readonly` | boolean |  | Lines can be read, not ticked |
| `empty` | string |  | What to say when there is nothing in it. Empty: "Nothing on the list yet.", in the language of the page. |
| `labels` | object |  | { list?: string, clear?: string, empty?: string, ofTotal?: string, all?: string, allTicked?: string, removed?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-check` | `{ id, done, item, group }` | A line is ticked or unticked. Cancelable. |
| `vg-group-toggle` | `{ group, open }` | A section is folded or opened |
| `vg-check-clear` | `{ ids }` | The ticked lines are about to go. Cancelable. |

| Key | What it does |
|---|---|
| Space | Ticks the line |
| Enter / Space | On a section: folds or opens it |
| Tab | Next line or section |

| Method | What it does |
|---|---|
| `check(id, done)` | Ticks a line the way a person would, event included |
| `point(id)` | Opens its section, brings the line into view, tints it for a second |
| `clear()` | Takes the ticked lines away |

## `<vg-nav-list>`

Rows that lead somewhere, or rows with one action. With `action`, the name is the link and the button acts here: two targets, never one inside the other.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | Title of the list |
| `kicker` | string |  | Small capitals on the top strip |
| `items` | array |  | [{ id, label, detail?, meta?, href?, icon?, image?, action?, disabled? }]: `action` is the word on a button at the end of the row, instead of the chevron |
| `plain` | boolean |  | No frame: rows between plain rules, for a page that is already a card |
| `current` | string |  | Id of the row someone is on |
| `empty` | string |  | What to say when there is nothing in it. Empty: "Nothing here yet.", in the language of the page. |
| `labels` | object |  | { list?: string, noRows?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-nav-pick` | `{ id, item }` | A row is chosen; prevent it to route in the page. Cancelable. |
| `vg-nav-action` | `{ id, item }` | The button of a row is pressed |

| Key | What it does |
|---|---|
| Tab | Next row |
| Enter | Follows it |

| Method | What it does |
|---|---|
| `point(id)` | Brings a row into view and tints it for a second |

## `<vg-figure>`

A small label over a large value. A value that changes comes in from below when it grows, from above when it shrinks. Put a vg-number in the slot when the digits themselves should roll.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What it counts: "Preparation" |
| `value` | string |  | The value as it should read: "25", "1 h 10" |
| `unit` | string |  | Its unit, set small: "min" |
| `note` | string |  | A line under it: "10 less than last time" |
| `items` | array |  | [{ label, value, unit?, note? }]: several figures in one row, instead of the four props above |
| `framed` | boolean |  | Drawn as a card |

## `<vg-terms>`

Names and what they are. The brand decides how the two sides meet, through `--vg-kv-*`.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | Title of the list |
| `kicker` | string |  | Small capitals on the top strip |
| `items` | array |  | [{ term, value, href?, note? }] |
| `total` | object |  | The last line, set apart under a thick rule: { term, value } |
| `plain` | boolean |  | No frame, for a page that is already a card |
| `empty` | string |  | What to say when there is nothing in it. Empty: "Nothing to show.", in the language of the page. |
| `labels` | object |  | { nothing?: string, notGiven?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

## `<vg-table>`

A table to read. Under 460 px each row becomes a block with its labels, and stays a table for a screen reader.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | Title of the table |
| `kicker` | string |  | Small capitals on the top strip |
| `columns` | array |  | [{ key, label, type?: text\|number\|money, unit?, currency?, decimals? }]: the first one names the row |
| `rows` | array |  | Row objects, read by column key. `id` keeps a row's identity, `href` makes its name a link. |
| `total` | object |  | The last row, by column key: { item: 'Total', price: 84 } |
| `locale` | string |  | Language of the figures: "fr-FR". Empty: the page's. |
| `empty` | string |  | What to say when there are no rows. Empty: "Nothing to show.", in the language of the page. |
| `labels` | object |  | { nothing?: string, none?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Key | What it does |
|---|---|
| Tab | Goes through the links in the first column |

## `<vg-content-card>`

A thing with a picture. The link covers the card, the heart stays its own button. The slot goes under the facts.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `heading` | string |  | Its name |
| `image` | string |  | Picture address. Without one, the brand's surface with the first letter. |
| `alt` | string |  | What the picture shows, for someone who cannot see it. Empty when it adds nothing to the name. |
| `details` | array |  | Two or three facts: ["25 min", "4 people"] |
| `tag` | string |  | One word on the picture: "Dessert" |
| `href` | string |  | Where it leads |
| `likeable` | boolean |  | Offer the heart |
| `liked` | boolean |  | The heart is full |
| `labels` | object |  | { keep?: string, kept?: string, unkept?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-card-open` | `{ href }` | The card is followed; prevent it to route in the page. Cancelable. |
| `vg-like` | `{ liked }` | The heart is pressed. Cancelable. |

| Key | What it does |
|---|---|
| Tab | The card, then its heart |
| Enter | Follows the card, or presses the heart |

## `<vg-cover>`

The cover of a collection: one to four pictures, its name, how many. Two sheets show behind it when it holds several.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `heading` | string |  | Name of the collection |
| `count` | number |  | How many are in it |
| `unit` | string |  | What they are: "report" gives "1 report", "12 reports". Empty: "item", in the language of the page. |
| `units` | string |  | The plural, when it is not the word with an s |
| `images` | array |  | Up to four picture addresses |
| `href` | string |  | Where it leads. Without it the cover is a button. |
| `key` (`cover-key`) | string |  | Id sent with the event |
| `labels` | object |  | { count?: string, items?: string, noItems?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-cover-open` | `{ key, heading }` | It is opened. Cancelable. |

| Key | What it does |
|---|---|
| Enter | Opens it |

## `<vg-week>`

Seven days, as a strip or as rows. Give only the days that have something. A day that has just been planned swells (strip) or takes a tint (rows).

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | Title of the week |
| `kicker` | string |  | Small capitals on the top strip |
| `layout` | string | `strip` | strip \| rows |
| `start` | string |  | First day shown, as 2026-12-21. Empty: the first day in `days`, or this week. |
| `days` | array |  | [{ date, items?: [{ id, label, detail?, slot?, href? }], note? }]: only the days that have something |
| `slots` | array |  | ["Morning", "Afternoon"]: the places in a day, one column each in rows. An item says which with `slot`. |
| `value` | string |  | The chosen day in the strip, as 2026-12-24 |
| `today` | string |  | The day marked as today, for examples and tests. Empty: the real one. |
| `locale` | string |  | Language of the day names: "en-GB". Empty: the closest `lang`, else the page's. |
| `editable` | boolean |  | Rows offer Add and Change |
| `intro` | boolean |  | Fill the dots, or bring the rows in, when it comes on screen |
| `labels` | object |  | { week?: string, nothingPlanned?: string, emptySlot?: string, add?: string, change?: string, addTo?: string, changeThis?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-day-pick` | `{ date, day }` | Strip: a day is chosen. Cancelable. |
| `vg-day-edit` | `{ date, slot, id }` | Rows: Add (no `id`) or Change is pressed |

| Key | What it does |
|---|---|
| Tab | Next day, or next action |
| Enter / Space | Chooses the day |

| Method | What it does |
|---|---|
| `play()` | Fills the dots again, or brings the rows in |
| `point(date)` | Brings a day into view and points at it |

## `<vg-chevron-steps>`

Where something stands. Under 520 px only the step it is at keeps its words; the others keep a check or a number.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What moves along: "Report". Empty: "Progress", in the language of the page. |
| `steps` | array |  | [{ id, label }] or plain strings |
| `current` | string | `0` | Id or position (from 0) of the step it is at; "done" when all are behind |
| `pickable` | boolean |  | Steps already done can be gone back to |
| `labels` | object |  | { progress?: string, done?: string, current?: string, todo?: string, allDone?: string, at?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-step-pick` | `{ id }` | A step already done is chosen (with `pickable`). Cancelable. |

| Key | What it does |
|---|---|
| Tab | Goes through the steps that can be gone back to |

## `<vg-disclosure>`

A line that opens on more. The content is the slot. Built on vg-collapse, so it reverses in the middle of a movement.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `heading` | string |  | The line itself: "What I avoid" |
| `detail` | string |  | Two or three words at its end: "4 things" |
| `open` | boolean |  | Open |
| `framed` | boolean |  | Drawn as a card instead of a line between two rules |

| Event | Detail | When |
|---|---|---|
| `vg-toggle` | `{ open }` | About to open or close. Cancelable. |

| Key | What it does |
|---|---|
| Enter / Space | Opens or closes |

| Method | What it does |
|---|---|
| `toggle()` | Opens it if it is closed, closes it if it is open |

## Words and languages

The parts speak English or French: buttons, counts, complaints, what a screen reader hears. The language is the closest
`lang`: `<html lang="fr">` for the whole app, or `lang="fr"` on a section. Any other language gets English.

- `data-vg-locale` on `<html>` changes how dates and figures are written, never the words.
- `locale="fr-FR"` on a date field or a week sets both for that part.
- `labels` replaces words one by one: `el.labels = { clear: 'Vider le panier' }`, or as JSON in the attribute. Each part lists its keys. Keep the `{blanks}`; `one | many` is chosen by `{n}`.
- Set `lang` before the parts are drawn. After a change on a live page, call `requestUpdate()` on them.
- What you write yourself (labels, options, errors, names of days in `days`) is shown as you wrote it.

| Key | English | French |
|---|---|---|
| `list` | List | Liste |
| `remove` | Remove {name} | Retirer {name} |
| `notCertain` | (not certain) | (incertain) |
| `alert` | Alert | Alerte |
| `ok` | Done | C’est fait |
| `info` | Note | À noter |
| `warn` | Watch out | Attention |
| `clear` | Remove what is ticked | Retirer ce qui est coché |
| `empty` | Nothing on the list yet. | Rien dans la liste pour l’instant. |
| `ofTotal` | {n} of {total} | {n} sur {total} |
| `all` | all {n} | {n} sur {n} |
| `allTicked` | All {n} ticked | Tout est coché ({n}) |
| `removed` | Removed {n} line \| Removed {n} lines | {n} ligne retirée \| {n} lignes retirées |
| `noRows` | Nothing here yet. | Rien ici pour l’instant. |
| `nothing` | Nothing to show. | Rien à afficher. |
| `none` | none | aucun |
| `notGiven` | not given | non renseigné |
| `progress` | Progress | Avancement |
| `done` | done | fait |
| `current` | now | en cours |
| `todo` | to come | à venir |
| `allDone` | {label}: all done | {label} : tout est fait |
| `at` | {label}: {step} | {label} : {step} |
| `keep` | Keep {name} in favourites | Garder {name} dans les favoris |
| `kept` | {name} is in your favourites | Dans les favoris : {name} |
| `unkept` | {name} is no longer in your favourites | Plus dans les favoris : {name} |
| `count` | {n} {what} | {n} {what} |
| `items` | item \| items | élément \| éléments |
| `noItems` | No {what} yet | Vide pour l’instant |
| `week` | Week | Semaine |
| `nothingPlanned` | nothing planned | rien de prévu |
| `emptySlot` | Nothing planned | Rien de prévu |
| `add` | Add | Ajouter |
| `change` | Change | Modifier |
| `addTo` | Add: {where} | Ajouter : {where} |
| `changeThis` | Change {name}: {where} | Modifier {name} : {where} |

