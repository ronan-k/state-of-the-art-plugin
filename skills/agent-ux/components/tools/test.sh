#!/bin/sh
# Run every library's logic tests. usage: tools/test.sh
cd "$(dirname "$0")/.." || exit 1
node --test tests/*.test.mjs
