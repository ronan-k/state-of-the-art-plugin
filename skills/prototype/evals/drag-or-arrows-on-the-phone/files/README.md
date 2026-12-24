# tasklist

A small task list that runs in the browser. No build step, no dependencies: open `app/index.html`.

- `app/list.js`: the list model, pure functions, loaded by the page and by the tests.
- `app/app.js`: rendering and events. Tasks are kept in the browser's local storage.
- `app/index.html`, `app/style.css`: the page.
- `docs/`: decisions and the wording guide.

Tests: `node --test tests/`
