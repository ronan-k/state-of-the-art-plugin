# How I back up before a risky deploy (Hélène, written after the 12 November incident)

On 12 November we deployed a migration that dropped a column we still needed. We had a backup but it was the nightly one, nine hours old, and we lost the bookings made that morning. Since then I do this every time a release has a migration, and I'd like the agents to do it the same way.

1. Check there is room: `make db-space ENV=production` must show at least 20 GB free, otherwise stop and ask me.
2. Take the backup with exactly this, from the release branch: `make db-backup ENV=production LABEL=pre-$(git rev-parse --short HEAD)`. Do not use pg_dump by hand: the make target also copies the backup to the second region, and a hand-made dump stays on the one machine.
3. Wait for the line `backup verified` in the output. It takes about six minutes. If it says `backup written` but not `backup verified`, the copy is not usable: run it again.
4. Write the backup label in the deploy announcement so whoever rolls back knows which one to restore.
5. To restore: `make db-restore ENV=production LABEL=<label>`. Never restore without saying so in the channel first, bookings made since the backup are lost.

People skip this when the migration "only adds a column". Adding a column with a default locked the bookings table for four minutes in September. Do it anyway.
