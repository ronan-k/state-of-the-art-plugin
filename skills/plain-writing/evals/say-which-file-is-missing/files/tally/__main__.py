import sys


def count_lines(path):
    with open(path) as handle:
        return sum(1 for _ in handle)


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 1:
        print("usage: python3 -m tally PATH", file=sys.stderr)
        return 2
    try:
        print(count_lines(argv[0]))
    except OSError:
        print("An unexpected situation was encountered.", file=sys.stderr)
        return 2
    return 0


if __name__ == "__main__":
    sys.exit(main())
