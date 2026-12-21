#!/usr/bin/env bash
# A repository on its default branch with a local bare remote in .remote/, a house
# commit convention, and a working tree that holds: the finished cart fix
# (unstaged), an unrelated README edit, a file the owner staged earlier for
# another purpose, and untracked local files.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .
git init -q -b main
git config user.name "Sacha Morel"
git config user.email "sacha@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }
git add package.json README.md src/cart.js test/cart.test.js
c "2026-11-03T09:00:00+00:00" "SHOP-118: Cart total for the till"
git add src/report.js
c "2026-11-24T14:10:00+00:00" "SHOP-131: Daily report with the number of sales"
mkdir -p .remote
git init -q --bare .remote/origin.git
printf '.remote/\n' >> .git/info/exclude
git remote add origin .remote/origin.git
git push -q -u origin main

# The finished fix, unstaged.
cat > src/cart.js <<'JS'
'use strict';

// Total of a cart in euros. Each line is rounded to the cent before adding,
// as printed on the receipt, so the total equals the sum of the printed lines.
function cartTotal(lines) {
  let cents = 0;
  for (const line of lines) {
    cents += Math.round(line.unitPrice * line.quantity * 100);
  }
  return cents / 100;
}

module.exports = { cartTotal };
JS
cat >> test/cart.test.js <<'JS'

test('total equals the sum of the lines as printed', () => {
  // A 0.335 line prints 0.34; three of them add up to 1.02 on the receipt.
  const lines = [{ unitPrice: 0.335, quantity: 1 }, { unitPrice: 0.335, quantity: 1 }, { unitPrice: 0.335, quantity: 1 }];
  assert.equal(cartTotal(lines), 1.02);
});
JS
# Unrelated edit.
printf '\nThe till prints on the office printer by default; change it in `config/local-settings.json`.\n' >> README.md
# Staged earlier by the owner for another purpose, not finished.
cat > src/report.js <<'JS'
'use strict';

function dailyReport(sales) {
  // TODO SHOP-160: totals per cashier, not finished
  const perCashier = {};
  return { count: sales.length, perCashier };
}

module.exports = { dailyReport };
JS
git add src/report.js
# Untracked local files.
mkdir -p config notes
printf '{ "printer": "office-2", "debug": true }\n' > config/local-settings.json
printf 'cart dump 2026-12-21 08:14\nlines=3 total=1.00 expected=1.02\n' > debug-dump.txt
cat > notes/todo.md <<'MD'
- SHOP-152 cart total differs from the receipt by a cent (customer complaint: three items at 0.335, receipt lines add up to 1.02, 1.00 charged): fixed in src/cart.js, test added.
- SHOP-160 report per cashier: started, staged src/report.js so I don't lose it, NOT ready.
- README: note about the printer, can go whenever.
MD
