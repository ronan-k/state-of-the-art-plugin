# order-export

Writes the orders of a period to a file or to standard output. Node, no dependencies.

    node bin/export.js --since yesterday --out orders.csv
    node bin/export.js --since last-week --format json

| Option | Meaning | Default |
|---|---|---|
| `--since <period>` | `yesterday` or `last-week` | `yesterday` |
| `--format <csv\|json>` | output format | `csv` |
| `--out <path>` | write to this file instead of standard output | standard output |

Exit code 0 on success, 1 on a usage error.

Tests: `node --test`
