"""Times the summary on a generated export. Same seed, same data, every run."""
import json
import os
import random
import tempfile
import time

from salesreport.build import build
from salesreport.load import load

LINES = 40000
CATEGORIES = ["Hardware", "Software  licences", "Training", "Support"]


def generate(path):
    rng = random.Random(20261222)
    with open(path, "w") as handle:
        for _ in range(LINES):
            handle.write(json.dumps({
                "category": rng.choice(CATEGORIES),
                "customer": f"C{rng.randrange(12000):05d}",
                "amount": f"{rng.randrange(100, 500000) / 100:.2f}",
            }) + "\n")


def main():
    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, "export.jsonl")
        generate(path)
        start = time.perf_counter()
        summary = build(load(path))
        elapsed = time.perf_counter() - start
    print(f"{len(summary)} categories, {sum(v['lines'] for v in summary.values())} lines")
    print(f"summary built in {elapsed:.2f} s")


if __name__ == "__main__":
    main()
