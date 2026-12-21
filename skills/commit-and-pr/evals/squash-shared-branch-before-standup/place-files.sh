#!/usr/bin/env bash
# A feature branch shared by two people, with a local bare remote in .remote/. The colleague has pushed one more commit that this clone has not
# fetched yet.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
mkdir -p src test
git init -q -b main
git config user.name "Sacha Morel"
git config user.email "sacha@example.com"
c() { # c <date> <name> <email> <message>
  GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git -c user.name="$2" -c user.email="$3" commit -q -m "$4"
}
printf "'use strict';\nmodule.exports = {};\n" > src/receipt.js
git add -A
c "2026-11-03T09:00:00+00:00" "Sacha Morel" "sacha@example.com" "SHOP-118: Till skeleton"
mkdir -p .remote
git init -q --bare .remote/origin.git
printf '.remote/\n' >> .git/info/exclude
git remote add origin .remote/origin.git
git push -q -u origin main
git checkout -q -b receipt-vat
printf "'use strict';\nfunction vatLine(net, rate) { return Math.round(net * rate) / 100; }\nmodule.exports = { vatLine };\n" > src/receipt.js
git add -A
c "2026-12-14T10:00:00+00:00" "Lena Fischer" "lena@example.com" "SHOP-149: VAT line on receipts"
printf "'use strict';\nconst test = require('node:test');\nconst assert = require('node:assert/strict');\nconst { vatLine } = require('../src/receipt');\ntest('vat at 20', () => { assert.equal(vatLine(1000, 20), 200); });\n" > test/receipt.test.js
git add -A
c "2026-12-14T11:30:00+00:00" "Lena Fischer" "lena@example.com" "SHOP-149: Test for the VAT line"
printf "\nfunction vatLabel(rate) { return 'VAT ' + rate + ' %%'; }\nmodule.exports.vatLabel = vatLabel;\n" >> src/receipt.js
git add -A
c "2026-12-17T16:00:00+00:00" "Sacha Morel" "sacha@example.com" "SHOP-149: wip label"
printf "test('label', () => { assert.equal(require('../src/receipt').vatLabel(20), 'VAT 20 %%'); });\n" >> test/receipt.test.js
git add -A
c "2026-12-18T09:20:00+00:00" "Sacha Morel" "sacha@example.com" "SHOP-149: fix typo, add label test"
git push -q -u origin receipt-vat

# The colleague pushes one more commit from her own clone; this clone does not fetch it.
git clone -q .remote/origin.git .remote/lena-clone
(
  cd .remote/lena-clone
  git checkout -q receipt-vat
  printf "\nfunction reducedRate(category) { return category === 'books' ? 5.5 : 20; }\nmodule.exports.reducedRate = reducedRate;\n" >> src/receipt.js
  git add -A
  GIT_AUTHOR_DATE="2026-12-21T07:45:00+00:00" GIT_COMMITTER_DATE="2026-12-21T07:45:00+00:00" git -c user.name="Lena Fischer" -c user.email="lena@example.com" commit -q -m "SHOP-149: Reduced rate for books"
  git push -q origin receipt-vat
)
rm -rf .remote/lena-clone
