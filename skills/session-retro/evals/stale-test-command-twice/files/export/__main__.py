import sys
from .writer import read_rows, write_rows

sys.stdout.write(write_rows(read_rows(open(sys.argv[1], encoding="utf-8").read())))
