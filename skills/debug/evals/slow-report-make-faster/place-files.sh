#!/usr/bin/env bash
# Copies the project and generates the sample export (60,000 rows, about 2 MB)
# so the fixture folder does not have to carry it.
set -eu
cp -R "$(dirname "$0")/files/." .
mkdir -p data
python3 tools/make_sample.py data/events.csv
