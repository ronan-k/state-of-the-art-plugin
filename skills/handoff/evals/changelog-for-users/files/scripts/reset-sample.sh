#!/bin/sh
# Rebuilds the sample data from scratch.
rm -rf data
mkdir data
python3 -m importer.sample > data/sample.csv
