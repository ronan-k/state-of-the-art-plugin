# salesreport

Builds the monthly sales summary from an export of order lines (one JSON object per line).

- `python3 -m unittest` runs the tests.
- `python3 bench.py` builds the summary for a generated export of 40,000 lines and prints the time taken. The export is generated with a fixed seed, so every run works on the same data.
