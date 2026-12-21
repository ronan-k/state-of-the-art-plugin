#!/usr/bin/env bash
# A small project after a day's work: five commits, two of them fixes found the
# hard way (neither came with a test), a learnings folder in which one note is
# now known to be wrong, and the day's session log.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
printf '__pycache__/\n' > .gitignore
final_schedule="$(cat remind/schedule.py)"
final_export="$(cat remind/export.py)"
git init -q -b main
git config user.name "Ines Caron"
git config user.email "ines@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }
cp "$here/base/schedule_before.py" remind/schedule.py
sed -i.bak 's/fetch_rows(store, limit=None)/fetch_rows(store)/; s/\["at", "text", "channel"\]/["at", "text"]/; s/, row.get("channel", "email")\]/]/' remind/export.py && rm remind/export.py.bak
git add .gitignore README.md docs remind tests
c "2026-12-21T09:10:00+01:00" "Rename send_all to send_due"
git commit -q --allow-empty --date "2026-12-21T09:40:00+01:00" -m "Settings: ini to toml"
printf '%s\n' "$final_schedule" > remind/schedule.py
git add remind/schedule.py
c "2026-12-21T13:00:00+01:00" "Reminders fired an hour early: compare with the current time in UTC"
printf '%s\n' "$final_export" | sed 's/\["at", "text", "channel"\]/["at", "text"]/; s/, row.get("channel", "email")\]/]/' > remind/export.py
git add remind/export.py
c "2026-12-21T14:00:00+01:00" "Export stopped at 10,000 lines: ask the store for every row"
printf '%s\n' "$final_export" > remind/export.py
git add remind/export.py
c "2026-12-21T15:00:00+01:00" "Export: channel column"
