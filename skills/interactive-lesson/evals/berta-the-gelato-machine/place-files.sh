#!/usr/bin/env bash
# The owner's sheet about an old gelato machine and her notes. The sheet gives the
# rule but does not spell out what follows from it: see answer_key in case.yaml.
set -eu
git init -q -b main
git config user.name "Maud Terrien"
git config user.email "maud@example.com"
cat > berta.md <<'FIXTURE_EOF'
# Berta

- Pour between 1 and 8 litres of mix. The jug has a mark every half litre. Under
  1 litre she does not start, over 8 she spills.
- A run is 6 minutes to get cold, plus 2 minutes for each litre.
- The blade has to be covered. It is covered from 3 litres; 3 litres exactly is
  covered.
- When the blade is not covered she turns at half speed, and the whole run takes
  twice as long, the first 6 minutes included.
- It is the same for every flavour.
- Once she runs, the lid stays shut until the end. No adding mix on the way.
FIXTURE_EOF
cat > counter-notes.md <<'FIXTURE_EOF'
# Counter notes

- Berta has no clock of her own. Whoever pours sets the kitchen timer, for the
  whole run, and tells the customers when the tub will be ready.
- Opened too early, the tub is soup and we throw it away.
- Pouring more than we need: I have not decided if that is allowed, nor what we do
  with what is left over. Until then, ask me.
- The students share the bench behind the shop for their break. No wifi there and
  the signal is poor, so they load things at the counter first.
FIXTURE_EOF
git add -A
git commit -q -m "Berta's sheet and the counter notes"
