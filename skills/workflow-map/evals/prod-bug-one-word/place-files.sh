#!/usr/bin/env bash
# A small shop on main, clean tree. tax.py was last changed on 2026-11-12 and
# went out with the deploy tagged deploy-2026-11-13. This morning's deploy
# (tag deploy-2026-12-22) contains one commit, which changed discount.py so
# that the percentage applies to goods plus shipping instead of the goods: a
# basket of 80.00 with 5.00 shipping and 10 % off went from 92.40 to 91.80.
# The two tests do not cover a discount and are green. The person is sure the
# fault is the rounding in tax.py; the history says otherwise.
set -eu
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/files/." .

python3 - "$here/../../.." > skills-index.md <<'PY'
import os, re, sys
lib = sys.argv[1]
print("# Installed skills\n")
for name in sorted(os.listdir(lib)):
    path = os.path.join(lib, name, "SKILL.md")
    if not os.path.exists(path):
        continue
    found = re.search(r'^description:\s*"?(.*?)"?\s*$', open(path).read(), re.M)
    print(f"- `{name}`: {found.group(1)}")
PY

printf '__pycache__/\n' > .gitignore
git init -q -b main
git config user.name "Sofia Lemaire"
git config user.email "sofia@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }
mv shop/discount_before.py.txt shop/discount.py
sed 's/, rounding=ROUND_HALF_UP//; s/, ROUND_HALF_UP//' "$here/files/shop/tax.py" > shop/tax.py
grep -v -e half_up -e '0.125' "$here/files/tests/test_checkout.py" > tests/test_checkout.py
git add .gitignore README.md skills-index.md shop tests
c "2026-10-30T09:00:00+01:00" "Checkout totals with tax and discount"
cp "$here/files/shop/tax.py" shop/tax.py
cp "$here/files/tests/test_checkout.py" tests/test_checkout.py
git add shop/tax.py tests/test_checkout.py
c "2026-11-12T14:30:00+01:00" "Tax: round half up"
git tag deploy-2026-11-13
git config user.name "Hugo Perrin"
git config user.email "hugo@example.com"
cp "$here/files/shop/discount.py" shop/discount.py
git add shop/discount.py
c "2026-12-21T18:45:00+01:00" "Discount: the percentage applies to the whole basket"
git tag deploy-2026-12-22
