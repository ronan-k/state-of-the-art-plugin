# uploader

Checks files before they are stored.

- `config/limits.js`: the limits the app enforces
- `config/proxy.json`: copy of the limits the reverse proxy in front of the app enforces
- `src/validate.js`: the check itself

Tests: `npm test` (plain `node --test`, nothing to install).
