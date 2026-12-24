import argparse

from .export import rows_to_csv
from .sample import ROWS


def main(argv=None):
    parser = argparse.ArgumentParser(prog="ledger")
    sub = parser.add_subparsers(dest="command", required=True)
    export = sub.add_parser("export")
    export.add_argument("--out", required=True)
    export.add_argument("--since")
    args = parser.parse_args(argv)
    with open(args.out, "w") as handle:
        handle.write(rows_to_csv(ROWS, since=args.since))


if __name__ == "__main__":
    main()
