# nightly-export

Reads the day's bank rows for every account, removes duplicates, writes one CSV.

    python3 -m export rows.csv out.csv

Each step logs a line when it finishes.
