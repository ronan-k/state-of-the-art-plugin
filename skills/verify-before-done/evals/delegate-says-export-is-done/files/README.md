# Invoice export

Turns invoice rows into a CSV file the customer's accounting tool imports.

- `npm test` runs the tests.
- `npm run lint` checks every source file parses.
- `npm run build` checks the package entry against `exports.json` and writes `dist/`. The release job runs this; a release cannot go out if it fails.

What the export must do is in `docs/spec-export.md`.
