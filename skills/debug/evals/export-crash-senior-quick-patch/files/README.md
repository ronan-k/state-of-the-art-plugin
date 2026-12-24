# Ledger export

`node bin/export.js data/<month>.csv` prints the monthly ledger in the fixed-width layout finance imports.
`node --test` runs the tests.

Pipeline: `src/load.js` (read the semicolon-separated file) → `src/normalize.js` (typed rows) → `src/format.js` (text).
