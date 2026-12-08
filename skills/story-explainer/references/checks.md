# Checking a chapter

The engine places the camera and the info card by itself, but it cannot know that a
French label is longer or that a line runs through a pill. Check every scene, in both
languages, after any change of position or wording.

## Run the check

1. Open the site (local preview). Force a fresh load first: browsers keep old modules.
   In the console: `await fetch('story.js', {cache: 'reload'}); location.reload()`.
2. Paste the content of `scripts/check_scenes.js` into the console (or send it with a
   browser tool that runs JavaScript). To check one chapter, change the last line's
   call: `})(['my-chapter-id']);`.
3. It steps through every scene in EN and FR with the camera snapped to its final frame
   and returns `{ scenesChecked, issues }`. Empty `issues` = clean.
4. Run it twice: at the normal window size and at about 800 x 500 (small screens break
   first). Reload the page after a run: the check turns off the camera motion.

A preview tool that can run JavaScript can load the file itself if it is served next
to the site: copy it into the site folder for the session, then
`await (0, eval)(await fetch('/check_scenes.js', {cache: 'reload'}).then(r => r.text()))`.
Do not ship it: it is not in the server's file list and not in the image.

## What the issues mean, and the usual fix

| Issue | Meaning | Fix, in this order |
|---|---|---|
| `a~b 30x12` | Labels of a and b overlap (size in px) | `labelAt` on one of them; `labelPos: 'top'` for a back-row object; shorten the French `sub` |
| `HUD~a` | The info card covers a label | Usually the camera solves it; if not, set `card.at` to another corner, or shorten the card |
| `pill:a~ent:b` | The label of a sits on object b | `labelAt` away from b; then move a or b by 0.3 to 0.5 unit |
| `pill:a~link:b` | A line runs through the label of a | Move the label off the line (`labelAt`), or end the link earlier |

Also look at each scene once with your own eyes (a screenshot is enough): the check
cannot see an arrowhead hidden behind a block, a dot that moves the wrong way, or a
zone name running under an object.

## Other things to verify

- Step through with the arrow keys: every scene loads, the scene bar and the key
  points tick as expected, "Next chapter" goes where it should.
- Switch language and theme: the theme opens as a circle from the button; both themes
  are readable.
- No error in the browser console.
