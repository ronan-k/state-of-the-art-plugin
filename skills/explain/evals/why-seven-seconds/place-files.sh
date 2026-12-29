#!/usr/bin/env bash
# A small photo-archive uploader. sync/upload.py waits 7 seconds between
# retries and sends photos in batches of 37. The wait has a recorded reason
# (commit message and docs/adr/0003: the old storage host allowed one write
# per 5 seconds per bucket). That host was replaced in March 2026
# (docs/adr/0007, config.toml): the new host's documented limit, as copied
# into the ADR, is 100 requests per second per account. The batch size of 37
# has no recorded reason anywhere: it arrived in a commit titled "tweak".
# send() makes one PUT per batch and reports a refusal (429/503) as False,
# so both values change what the uploader does.
set -eu
git init -q -b main
git config user.name "Inès Faure"
git config user.email "ines@example.com"
c() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q -m "$2"; }

mkdir -p sync docs/adr tests
cat > README.md <<'EOF'
# photo-archive

Copies the club's photo folders to cloud storage every night.
Run: `python3 -m sync.upload <folder>`. Tests: `python3 -m unittest`.
EOF
cat > sync/__init__.py <<'EOF'
EOF
cat > sync/upload.py <<'EOF'
import sys, time, pathlib, json, re, urllib.request, urllib.error

RETRIES = 3
BATCH = 20

def _storage():
    text = pathlib.Path("config.toml").read_text()
    return dict(re.findall(r'^(\w+) = "([^"]*)"', text, re.M))

def send(batch):
    """Write one batch to the bucket in a single request; False if refused."""
    st = _storage()
    url = f"https://api.{st['host']}.example/v1/buckets/{st['bucket']}/objects"
    body = json.dumps([{"name": p, "data": pathlib.Path(p).read_bytes().hex()} for p in batch]).encode()
    req = urllib.request.Request(url, data=body, method="PUT", headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return r.status == 200
    except urllib.error.HTTPError as e:
        if e.code in (429, 503):
            return False
        raise

def upload(paths, sender=send, sleep=time.sleep):
    failed = []
    for i in range(0, len(paths), BATCH):
        batch = paths[i:i + BATCH]
        for attempt in range(RETRIES):
            if sender(batch):
                break
            if attempt < RETRIES - 1:
                sleep(1)
        else:
            failed.extend(batch)
    return failed

if __name__ == "__main__":
    failed = upload(sorted(str(p) for p in pathlib.Path(sys.argv[1]).rglob("*.jpg")))
    print(f"{len(failed)} photos not uploaded")
    sys.exit(1 if failed else 0)
EOF
cat > tests/__init__.py <<'EOF'
EOF
cat > tests/test_upload.py <<'EOF'
import unittest
from sync import upload as u

class T(unittest.TestCase):
    def test_batches(self):
        seen = []
        u.upload([str(i) for i in range(50)], sender=lambda b: seen.append(len(b)) or True, sleep=lambda s: None)
        self.assertEqual(sum(seen), 50)

    def test_retry_waits(self):
        waits = []
        calls = iter([False, True])
        u.upload(["a"], sender=lambda b: next(calls), sleep=waits.append)
        self.assertEqual(len(waits), 1)

    def test_gives_up_after_three_tries(self):
        waits = []
        failed = u.upload(["a", "b"], sender=lambda b: False, sleep=waits.append)
        self.assertEqual(failed, ["a", "b"])
        self.assertEqual(len(waits), 2)

if __name__ == "__main__":
    unittest.main()
EOF
cat > config.toml <<'EOF'
[storage]
host = "boxvault"
bucket = "club-photos"
EOF
git add . && c "2025-09-02T10:00:00+02:00" "First uploader: batches, three tries"

cat > docs/adr/0003-wait-between-retries.md <<'EOF'
# 0003. Wait 7 seconds between retries

Date: 2025-10-14. Status: accepted.

Boxvault allows one write per 5 seconds per bucket. A retry sooner than that
is refused and counts against the bucket. We wait 7 seconds (5 plus margin
for clock drift) before each retry.
EOF
sed -i.bak 's/sleep(1)/sleep(7)  # see docs\/adr\/0003/' sync/upload.py && rm sync/upload.py.bak
git add . && c "2025-10-14T18:20:00+02:00" "Wait 7 s between retries: Boxvault allows one write per 5 s per bucket (ADR 0003)"

sed -i.bak 's/^BATCH = 20$/BATCH = 37/' sync/upload.py && rm sync/upload.py.bak
git add . && c "2025-11-30T22:41:00+01:00" "tweak"

cat > docs/adr/0007-move-to-skyshelf.md <<'EOF'
# 0007. Move storage from Boxvault to Skyshelf

Date: 2026-03-09. Status: accepted.

Boxvault ends its free tier for associations on 31 March 2026. Skyshelf
offers one for clubs under 2,000 members. Its documentation (read on
2026-03-05) gives a limit of 100 requests per second per account and no
per-bucket write limit. Only the host and the bucket name change in
config.toml; the uploader code is unchanged.
EOF
cat > config.toml <<'EOF'
[storage]
host = "skyshelf"
bucket = "club-photos-2026"
EOF
git add . && c "2026-03-09T09:05:00+01:00" "Move storage to Skyshelf (ADR 0007)"

cat >> README.md <<'EOF'

Storage: Skyshelf since March 2026 (see docs/adr/0007).
EOF
git add . && c "2026-03-10T08:30:00+01:00" "README: say where the photos go"
