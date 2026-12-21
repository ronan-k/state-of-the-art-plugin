#!/usr/bin/env bash
# Nightly: export yesterday's orders and load them into the warehouse.
set -eu
cd "$(dirname "$0")/.."

OUT="${EXPORT_DIR:-/var/exports}/orders-$(date +%Y%m%d).csv"
node bin/export.js --since yesterday --out "$OUT"
./scripts/load-warehouse.sh "$OUT"
