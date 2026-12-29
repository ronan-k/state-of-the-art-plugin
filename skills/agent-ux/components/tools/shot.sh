#!/bin/sh
# Headless screenshot + console errors for a docs page. No shared browser needed.
# usage: tools/shot.sh <path under this folder, e.g. "docs/c.html?c=vg-plan"> <out.png> [width=1280] [height=2000] [dark|light]
# Requires the dev server on http://127.0.0.1:4173 (python3 -m http.server 4173 --directory .).
PORT=4174; curl -s -o /dev/null "http://127.0.0.1:$PORT/" || PORT=4173
URL="http://127.0.0.1:$PORT/$1"; OUT="$2"; W="${3:-1280}"; H="${4:-2000}"; THEME="${5:-light}"
CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE="$(mktemp -d)"
DARK=""; [ "$THEME" = "dark" ] && DARK="--force-dark-mode --blink-settings=preferredColorScheme=0"
[ "$THEME" = "light" ] && DARK="--blink-settings=preferredColorScheme=1"
TMPDIR="$PROFILE" "$CHROME" --headless=new --disable-extensions --disable-component-update --disable-gpu --hide-scrollbars --no-first-run --user-data-dir="$PROFILE" \
  --window-size="$W,$H" --virtual-time-budget=4000 --run-all-compositor-stages-before-draw --enable-logging=stderr --v=0 $DARK \
  --screenshot="$OUT" "$URL" 2>&1 | grep -E 'CONSOLE|Uncaught|SyntaxError|TypeError|ReferenceError|404' | grep -v 'favicon' | sed 's/^.*CONSOLE/CONSOLE/' | head -40
rm -rf "$PROFILE"
[ -f "$OUT" ] && echo "saved $OUT"
