# Inputs

Fields a person fills, or that an assistant fills for them. One look, three states: focus, wrong (outline and words
underneath), written by the assistant (a bar on the left and where it came from). All but the files take part in a real `<form>`.

```js
import '../inputs/index.js';
```

### Which one, when

| You need | Use |
|---|---|
| One field, placed where you want it | a part of this library |
| A whole form described by an agent as a list of fields | `vg-form` (genui) |
| A few options, all visible, in a form (radio buttons) | `vg-radio-group` (controls) |
| A few options, as the answer to an agent's question | `vg-choice` (genui) |
| How many, with a minus and a plus | `vg-stepper` (controls); typed, `vg-text-field` with `type="number"` |
| One out of many, known in advance | `vg-select` |
| One out of many, found by typing, or new | `vg-autocomplete` |
| The assistant filling a page field by field, with its cursor | `vg-agent-fill` (client); for one field, `fill()` here |
| Text that is read most of the time and edited in place | `vg-inline-edit` (states) |
| A file inside a conversation | `vg-attachment` (chat) |
| A list to tick | `vg-check-list` (data) |


## `<vg-text-field>`

One line, several lines, an email or a number, with its unit, icon and count. Checked on leaving, never while typing; the complaint goes as soon as the person edits.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What the field is: "Delivery note" |
| `name` | string |  | Key in events and in a surrounding form |
| `type` | string | `text` | text \| textarea \| email \| number \| tel \| url |
| `value` | string |  | The text. For a number, as typed: "12,5" |
| `placeholder` | string |  | An example of what goes in, never the label |
| `hint` | string |  | One line of help above the box |
| `error` | string |  | What is wrong, in words. Goes away as soon as the person edits. |
| `required` | boolean |  | Leaving it empty is an error |
| `optional` | boolean |  | Say "(optional)" after the label |
| `disabled` | boolean |  | Seen, not changed |
| `filled` | boolean |  | The assistant wrote this value: a bar and a tint, until the person edits it |
| `filledNote` (`filled-note`) | string |  | Where the assistant took it from: "From your last order" |
| `icon` | string |  | Icon at the start of the box: mail, user, link… |
| `unit` | string |  | Fixed text after the value: "kg", "€" |
| `min` | string |  | Smallest number accepted |
| `max` | string |  | Largest number accepted |
| `step` | string | `1` | What one press of the up or down key adds |
| `maxlength` | number |  | Longest text accepted. The count shows once three quarters are used. |
| `rows` | number | `3` | Lines a textarea starts with. It grows with its text and can be dragged. |
| `autocomplete` | string |  | The browser's autofill hint: "given-name", "postal-code" |
| `labels` | object |  | { optional?: string, filledBy?: string, enterThis?: string, enterValue?: string, badEmail?: string, badNumber?: string, min?: string, max?: string, tooLong?: string, text?: string, ofMax?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-field-input` | `{ name, value }` | At each keystroke |
| `vg-field-change` | `{ name, value }` | On leaving the field with another value |

| Key | What it does |
|---|---|
| Up / Down | In a number: one step, inside the limits |
| Tab | Leaves the field and checks it |

| Method | What it does |
|---|---|
| `validate()` | Checks now, shows what is wrong, returns true when all is well |
| `fill(value, note)` | The assistant writes: the value, a tint that fades, the bar and the note |
| `number` | The value as a number (read only): a comma or a point both work |

## `<vg-code-field>`

A one-time code. One real input under drawn cells, so paste, autofill from a message and screen readers work. Pasting a whole sentence keeps the digits.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What to type: "Code sent to camille@example.com". Empty: "One-time code", in the language of the page. |
| `name` | string |  | Key in events and in a surrounding form |
| `value` | string |  | The digits so far |
| `length` | number | `6` | How many digits the code has (3 to 8) |
| `hint` | string |  | One line of help above the cells |
| `error` | string |  | What is wrong: "This code has expired". Clears the cells' colour on the next digit. |
| `status` | string | `idle` | idle \| checking \| ok |
| `resendIn` (`resend-in`) | number |  | Seconds before a new code can be asked for (0: no such button) |
| `resendLabel` (`resend-label`) | string |  | The button that asks for a new code. Empty: "New code", in the language of the page. |
| `disabled` | boolean |  | Seen, not changed |
| `labels` | object |  | { code?: string, newCode?: string, newCodeIn?: string, checking?: string, accepted?: string, canAsk?: string, sent?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-field-input` | `{ name, value }` | At each digit |
| `vg-code-complete` | `{ name, value }` | With the last digit. Set `status` to `checking`, then `ok`, or set `error` |
| `vg-code-resend` | `{ name }` | A new code is asked for; the count starts again. Cancelable. |

| Key | What it does |
|---|---|
| 0 to 9 | Fills the cell; on a full cell, replaces it |
| Backspace | Removes the last digit |
| Left / Right | Moves between cells |

| Method | What it does |
|---|---|
| `clear()` | Empties the cells and puts the caret in the first |

## `<vg-search-field>`

A search box with its magnifier, and a key that brings the caret to it from anywhere on the page. The key is ignored while someone types in another field.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | Accessible name; shown above the box only with `showLabel`. Empty: "Search", in the language of the page. |
| `showLabel` (`show-label`) | boolean |  | Show the label above the box |
| `name` | string | `q` | Key in events and in a surrounding form |
| `value` | string |  | What was typed |
| `placeholder` | string |  | What can be searched: "A customer, an order, a parcel". Empty: "Search", in the language of the page. |
| `shortcut` | string | `/` | The key that brings the caret here from anywhere on the page. Empty: none. |
| `busy` | boolean |  | A search is running: a thin line travels under the box |
| `result` | string |  | How many were found, said at the end of the box: "12 orders" |
| `large` | boolean |  | The large form, for a search page |
| `disabled` | boolean |  | Seen, not changed |
| `labels` | object |  | { search?: string, clearSearch?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-field-input` | `{ name, value }` | At each keystroke |
| `vg-search` | `{ name, value }` | On Enter |

| Key | What it does |
|---|---|
| / | From anywhere on the page: goes to the box |
| Enter | Searches |
| Escape | Empties the box, then leaves it |

| Method | What it does |
|---|---|
| `clear()` | Empties the box and keeps the caret in it |

## `<vg-autocomplete>`

A text box that proposes. Focus stays in the box (ARIA combobox); a bar on the left of the list follows the arrows and the mouse. Accents and case are ignored.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What the field is: "Ingredient" |
| `name` | string |  | Key in events and in a surrounding form |
| `value` | string |  | The text in the box |
| `options` | array |  | [{ id, label, detail?, meta?, icon?, disabled? }] or plain strings |
| `remote` | boolean |  | The options are already filtered by the host (a search on a server): show them as they come |
| `loading` | boolean |  | The host is looking: said in the list while nothing has arrived |
| `limit` | number | `8` | Most options shown at once |
| `allowNew` (`allow-new`) | boolean |  | Offer to add what was typed when no option is exactly that |
| `newLabel` (`new-label`) | string |  | The word before what was typed on that line. Empty: "Suggest", in the language of the page. |
| `placeholder` | string |  | An example of what goes in |
| `hint` | string |  | One line of help above the box |
| `error` | string |  | What is wrong, in words. Goes away as soon as the person edits. |
| `required` | boolean |  | Leaving it empty is an error |
| `optional` | boolean |  | Say "(optional)" after the label |
| `disabled` | boolean |  | Seen, not changed |
| `filled` | boolean |  | The assistant wrote this value |
| `filledNote` (`filled-note`) | string |  | Where the assistant took it from |
| `labels` | object |  | { optional?: string, filledBy?: string, options?: string, clear?: string, nothingYet?: string, choose?: string, suggest?: string, suggestThis?: string, suggested?: string, looking?: string, noMatch?: string, noOption?: string, found?: string, chooseFromList?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-field-input` | `{ name, value }` | At each keystroke: with `remote`, search now and set `options` |
| `vg-pick` | `{ name, id, label, option }` | An option is chosen |
| `vg-suggest-new` | `{ name, value }` | The "Suggest" line is chosen. Cancelable. |
| `vg-field-change` | `{ name, value }` | After a choice, or on leaving with another text |

| Key | What it does |
|---|---|
| Down / Up | Opens the list, moves the bar |
| Enter | Takes the line the bar is on |
| Escape | Closes the list; a second time, empties the box |
| Tab | Leaves; what was typed stays |

| Method | What it does |
|---|---|
| `show()` | Opens the list |
| `clear()` | Empties the box |

## `<vg-select>`

One out of many, in a list drawn by the brand. For two to five options that fit on screen, use vg-radio-group: nothing to open.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What is chosen: "Aisle" |
| `name` | string |  | Key in events and in a surrounding form |
| `value` | string |  | Id of the chosen option |
| `options` | array |  | [{ id, label, detail?, meta?, icon?, disabled? }] or plain strings |
| `placeholder` | string |  | Shown while nothing is chosen. Empty: "Choose", in the language of the page. |
| `hint` | string |  | One line of help above the box |
| `error` | string |  | What is wrong, in words |
| `required` | boolean |  | Choosing nothing is an error |
| `optional` | boolean |  | Say "(optional)" after the label |
| `disabled` | boolean |  | Seen, not changed |
| `filled` | boolean |  | The assistant chose this |
| `filledNote` (`filled-note`) | string |  | Where the assistant took it from |
| `labels` | object |  | { optional?: string, filledBy?: string, options?: string, nothingYet?: string, choose?: string, chooseThis?: string, chooseOption?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-field-change` | `{ name, value, option }` | Another option is chosen |

| Key | What it does |
|---|---|
| Down / Up / Enter / Space | Opens the list |
| Down / Up / Home / End | Moves the bar |
| Letters | Goes to the next option that starts with them |
| Enter | Takes the option |
| Escape | Closes, nothing changes |

| Method | What it does |
|---|---|
| `show()` | Opens the list |
| `validate()` | Checks now, returns true when all is well |

## `<vg-date-field>`

A day, typed or picked. "24/12", "24 dec", "friday" and "tomorrow" are understood; without a year it is the next time that date comes. `value` is always `2026-12-24`. English and French are both read, accents optional: "24 déc", "vendredi prochain", "après-demain", "dans 3 jours". The language of the page settles what reads two ways ("mar 24"). "vendredi prochain" is the first Friday to come, "vendredi en huit" the one after; "vendredi 24 décembre" is refused when the 24th is no Friday. Figures follow the order of the locale, and the month starts on its first day: Monday in French.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What the day is for: "Delivery day" |
| `name` | string |  | Key in events and in a surrounding form |
| `value` | string |  | The day, as 2026-12-24 |
| `min` | string |  | First day accepted, as 2026-12-24 |
| `max` | string |  | Last day accepted, as 2026-12-24 |
| `today` | string |  | The day marked as today, for examples and tests. Empty: the real one. |
| `locale` | string |  | Language and order of dates: "en-GB". Empty: the closest `lang`, else the page's. |
| `hint` | string |  | One line of help above the box |
| `error` | string |  | What is wrong, in words |
| `required` | boolean |  | Leaving it empty is an error |
| `optional` | boolean |  | Say "(optional)" after the label |
| `disabled` | boolean |  | Seen, not changed |
| `filled` | boolean |  | The assistant chose this day |
| `filledNote` (`filled-note`) | string |  | Where the assistant took it from |
| `labels` | object |  | { optional?: string, filledBy?: string, date?: string, openCalendar?: string, closeCalendar?: string, chooseDay?: string, previousMonth?: string, nextMonth?: string, notADay?: string, orLater?: string, orEarlier?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-field-change` | `{ name, value }` | A day is chosen or typed |

| Key | What it does |
|---|---|
| Arrows | In the month: one day, one week |
| Home / End | Start and end of the week |
| Page Up / Page Down | One month |
| Enter | Takes the day |
| Escape | Closes and goes back to the button |

| Method | What it does |
|---|---|
| `show()` | Opens the month without moving the focus |
| `validate()` | Checks now, returns true when all is well |

## `<vg-file-field>`

Drop, or choose. The field shows; the host sends. On `vg-files-add` take the files, then report with `setFile`. A refused file says why.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What the files are: "Photo of the parcel" |
| `name` | string |  | Key in events and in a surrounding form |
| `files` | array |  | [{ id, name, size, type?, url?, status: 'ready'\|'uploading'\|'done'\|'failed', progress?, error? }] |
| `accept` | string |  | Kinds accepted, as the browser reads them: "image/*,.pdf" |
| `maxSize` (`max-size`) | number |  | Largest file in bytes (0: no limit) |
| `multiple` | boolean |  | Several files may be added |
| `button` | string |  | Text of the button. Empty: "Choose a file", in the language of the page. |
| `hint` | string |  | One line of help above the tray |
| `error` | string |  | What is wrong, in words |
| `optional` | boolean |  | Say "(optional)" after the label |
| `disabled` | boolean |  | Seen, not changed |
| `labels` | object |  | { optional?: string, chooseFile?: string, atMost?: string, anyFile?: string, letGo?: string, dropOne?: string, dropMany?: string, files?: string, partOf?: string, added?: string, failed?: string, tryAgain?: string, stop?: string, remove?: string, fileAdded?: string, addedAll?: string, removedAll?: string, notAccepted?: string, tooLarge?: string, image?: string, video?: string, audio?: string, pdf?: string, kindOf?: string, or?: string, units?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-files-add` | `{ name, files }` | Accepted files, each as `{ id, file }`. Cancelable. |
| `vg-file-retry` | `{ name, id }` | Try again, on a file that failed |
| `vg-file-remove` | `{ name, id }` | A file is taken away, or stopped. Cancelable. |

| Key | What it does |
|---|---|
| Enter / Space | On the button: opens the file chooser |
| Tab | Goes through the button and the × of each file |

| Method | What it does |
|---|---|
| `setFile(id, patch)` | Moves one file on, for example with `{ status: "uploading", progress: 0.4 }` |

## `<vg-checkbox>`

A real checkbox under a drawn one: the fill is swept in, the tick is traced, the box settles the way the brand settles.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What saying yes means: "Send me a reminder the day before" |
| `detail` | string |  | A second line, quieter |
| `name` | string |  | Key in events and in a surrounding form |
| `value` | string | `on` | What a form sends when it is ticked |
| `checked` | boolean |  | Ticked |
| `mixed` | boolean |  | Neither yes nor no: some of what it stands for is ticked |
| `error` | string |  | What is wrong, in words |
| `required` | boolean |  | It has to be ticked to go on |
| `disabled` | boolean |  | Seen, not changed |
| `filled` | boolean |  | The assistant ticked it |
| `filledNote` (`filled-note`) | string |  | Where the assistant took it from |
| `labels` | object |  | { filledBy?: string, tickThis?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-field-change` | `{ name, value, checked }` | Ticked or not. Cancelable. |

| Key | What it does |
|---|---|
| Space | Ticks or unticks |

| Method | What it does |
|---|---|
| `validate()` | Checks now, returns true when all is well |

Tokens read, all optional: `--vg-check-size`, `--vg-check-radius`, `--vg-check-on`, `--vg-check-tick`, `--vg-pop-scale`.

## `<vg-tag-input>`

Words as chips. A pasted list is cut at commas, semicolons and lines. Given where the words were said, chips fly from there to their place; removed, they shrink.

| Prop | Type | Default | What it is |
|---|---|---|---|
| `label` | string |  | What the chips are: "Things we avoid" |
| `name` | string |  | Key in events and in a surrounding form (sent once per chip) |
| `values` | array |  | The chips, as plain strings |
| `placeholder` | string |  | Shown in the empty part of the box. Empty: "Add one", in the language of the page. |
| `max` | number |  | Most chips accepted (0: no limit) |
| `hint` | string |  | One line of help above the box |
| `error` | string |  | What is wrong, in words |
| `optional` | boolean |  | Say "(optional)" after the label |
| `disabled` | boolean |  | Seen, not changed |
| `filled` | boolean |  | The assistant wrote these |
| `filledNote` (`filled-note`) | string |  | Where the assistant took them from |
| `labels` | object |  | { optional?: string, filledBy?: string, ofMax?: string, remove?: string, addedAll?: string, removedAll?: string, addOne?: string, chips?: string, pressAgain?: string, alreadyThere?: string } The words the part says itself, to replace some. French is built in, with `lang="fr"`. |

| Event | Detail | When |
|---|---|---|
| `vg-tags-change` | `{ name, values, added, removed }` | After each change |

| Key | What it does |
|---|---|
| Enter / comma | Adds the word |
| Backspace | In the empty box: points at the last chip, then removes it |
| Tab | Goes through the × of each chip |

| Method | What it does |
|---|---|
| `add(words, from)` | Adds chips; `from` is the element, or one per word, they fly from |
| `drop(words)` | Shrinks these out, returns a promise |
| `clear()` | Shrinks them all out |

## Words and languages

The parts speak English or French: buttons, counts, complaints, what a screen reader hears. The language is the closest
`lang`: `<html lang="fr">` for the whole app, or `lang="fr"` on a section. Any other language gets English.

- `data-vg-locale` on `<html>` changes how dates and figures are written, never the words.
- `locale="fr-FR"` on a date field or a week sets both for that part.
- `labels` replaces words one by one: `el.labels = { suggest: 'Proposer un ingrédient' }`, or as JSON in the attribute. Each part lists its keys. Keep the `{blanks}`; `one | many` is chosen by `{n}`.
- Set `lang` before the parts are drawn. After a change on a live page, call `requestUpdate()` on them.
- What you write yourself (labels, options, errors, names of days in `days`) is shown as you wrote it.

| Key | English | French |
|---|---|---|
| `optional` | (optional) | (facultatif) |
| `filledBy` | Filled by the assistant | Rempli par l’assistant |
| `options` | Options | Choix possibles |
| `clear` | Clear | Effacer |
| `nothingYet` | Nothing to choose from yet | Aucun choix pour l’instant |
| `choose` | Choose | Choisir |
| `enterThis` | Enter {label} | À remplir : {label} |
| `enterValue` | Enter a value | À remplir |
| `badEmail` | Enter an email address, like name@example.com | Saisir une adresse e-mail, comme nom@example.com |
| `badNumber` | Enter a number, like 12 or 12.5 | Saisir un nombre, comme 12 ou 12,5 |
| `min` | Enter {n} or more | Saisir {n} ou plus |
| `max` | Enter {n} or less | Saisir {n} ou moins |
| `tooLong` | Use {max} characters or fewer (now {n}) | {max} caractères au maximum ({n} actuellement) |
| `text` | Text | Texte |
| `ofMax` | {n} of {max} | {n} sur {max} |
| `suggest` | Suggest | Proposer |
| `suggestThis` | {word} “{text}” | {word} « {text} » |
| `suggested` | {name} suggested | Proposition envoyée : {name} |
| `looking` | Looking… | Recherche… |
| `noMatch` | Nothing matches “{text}” | Aucun résultat pour « {text} » |
| `noOption` | No option matches | Aucun résultat |
| `found` | {n} option \| {n} options | {n} résultat \| {n} résultats |
| `chooseFromList` | Choose one from the list | Choisir dans la liste |
| `chooseThis` | Choose {label} | À choisir : {label} |
| `chooseOption` | Choose an option | Faire un choix |
| `tickThis` | Tick this to go on | À cocher pour continuer |
| `code` | One-time code | Code à usage unique |
| `newCode` | New code | Nouveau code |
| `newCodeIn` | {label} in {time} | {label} dans {time} |
| `checking` | Checking the code | Vérification du code |
| `accepted` | Code accepted | Code accepté |
| `canAsk` | You can ask for a new code | Un nouveau code peut être demandé |
| `sent` | A new code is on its way | Un nouveau code arrive |
| `search` | Search | Rechercher |
| `clearSearch` | Clear the search | Effacer la recherche |
| `date` | Date | Date |
| `openCalendar` | Open the calendar | Ouvrir le calendrier |
| `closeCalendar` | Close the calendar | Fermer le calendrier |
| `chooseDay` | Choose a day | Choisir un jour |
| `previousMonth` | Previous month | Mois précédent |
| `nextMonth` | Next month | Mois suivant |
| `notADay` | Not a day. Write it like {example} | Date non reconnue. Écrire par exemple {example} |
| `orLater` | Choose {day} or later | Choisir le {day} ou après |
| `orEarlier` | Choose {day} or earlier | Choisir le {day} ou avant |
| `chooseFile` | Choose a file | Choisir un fichier |
| `atMost` | {size} at most | {size} au maximum |
| `anyFile` | Any kind of file | Tous les types de fichiers |
| `letGo` | Let go to add it | Relâcher pour ajouter |
| `dropOne` | Drop a file here | Déposer un fichier ici |
| `dropMany` | Drop files here | Déposer des fichiers ici |
| `files` | Files | Fichiers |
| `partOf` | {pct} % of {size} | {pct} % de {size} |
| `added` | added | ajouté |
| `failed` | It did not arrive | L’envoi a échoué |
| `tryAgain` | Try {name} again | Réessayer {name} |
| `stop` | Stop {name} | Arrêter {name} |
| `remove` | Remove {name} | Retirer {name} |
| `fileAdded` | {name} added | {name} ajouté |
| `addedAll` | Added {names} | Ajout : {names} |
| `removedAll` | Removed {names} | Retrait : {names} |
| `notAccepted` | Not accepted here. Choose {kinds} | Format non accepté. Choisir {kinds} |
| `tooLarge` | Too large: {size}, the limit is {max} | Trop lourd : {size}, la limite est de {max} |
| `image` | an image | une image |
| `video` | a video | une vidéo |
| `audio` | a recording | un enregistrement |
| `pdf` | a PDF | un PDF |
| `kindOf` | a {ext} file | un fichier {ext} |
| `or` |  or  |  ou  |
| `units` | B KB MB GB | o Ko Mo Go |
| `addOne` | Add one | Ajouter |
| `chips` | Added | Ajouts |
| `pressAgain` | {name}: press Backspace again to remove | {name} : appuyer encore sur Retour arrière pour retirer |
| `alreadyThere` | {names} already there | Déjà dans la liste : {names} |

