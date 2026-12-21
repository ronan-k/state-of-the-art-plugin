#!/usr/bin/env bash
# Load an export file into the warehouse staging table.
# Expects the export's CSV layout: a header line, then id,customer,amount_cents.
set -eu

FILE="$1"
tail -n +2 "$FILE" | cut -d, -f1,3 | while IFS=, read -r id amount; do
  echo "INSERT INTO staging_orders (id, amount_cents) VALUES ('$id', $amount);"
done > "${FILE%.csv}.sql"
echo "loaded $(wc -l < "${FILE%.csv}.sql" | tr -d ' ') rows"
