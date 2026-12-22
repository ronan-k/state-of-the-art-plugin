import sys

from .export import export_csv
from .sample import ROWS


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 1:
        print("usage: python3 -m exporter OUT.csv", file=sys.stderr)
        return 2
    export_csv(ROWS, argv[0])
    print(f"{len(ROWS)} lines written to {argv[0]}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
