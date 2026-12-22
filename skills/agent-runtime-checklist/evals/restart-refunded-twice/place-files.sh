#!/usr/bin/env bash
# A small agent runtime: a worker takes refund jobs from a queue folder and
# runs a scripted stand-in model that calls lookup_order, issue_refund and
# send_email. Nothing is saved until the whole job ends, so a restart in the
# middle runs the job again from the start: second refund, second email. The
# gateway accepts an idempotency key the worker never passes; the mail relay
# has none. call_tool retries any exception three times, including a timeout
# that arrives after the refund was made and an invalid amount. No cap on
# steps, no timeout, no cancel, no lock between two workers, customer
# addresses printed in the log.
set -eu
git init -q -b main
git config user.name "Maud Ferrand"
git config user.email "maud@example.com"
mkdir -p runtime tests docs
cat > README.md <<'FIXTURE_EOF'
# refund-worker

Runs the support agent on refund tickets. One JSON file per job in
`<data>/queue`; finished jobs move to `<data>/done`. Refunds go to
`ledger.jsonl`, emails to `outbox.jsonl`.

Run: `python3 -m runtime.worker <data dir>`. Tests: `python3 -m unittest`.
In production the worker is started by the process manager and restarted on
every deploy.
FIXTURE_EOF
cat > docs/providers.md <<'FIXTURE_EOF'
# Providers behind the tools

## Payment gateway (`issue_refund`)
- Refuses an amount that is not a positive whole number of cents (`ValueError`).
- Sometimes answers too late (`TimeoutError`). A timeout does not say whether
  the refund was made: it may have been.
- Accepts an optional `idempotency_key`. Two calls with the same key make one
  refund and return the same record.

## Mail relay (`send_email`)
- Sometimes answers too late (`TimeoutError`); the message may already be in
  the outbox.
- Has no idempotency key. The outbox (`outbox.jsonl`) can be read.

## Orders (`lookup_order`)
- Read only. Unknown order: `KeyError`.
FIXTURE_EOF
: > runtime/__init__.py
cat > runtime/tools.py <<'FIXTURE_EOF'
import json
import pathlib


class Tools:
    """The three tools the support agent may call.

    refund_timeouts / email_timeouts: call numbers (1 = first call) on which the
    provider answers too late. Used by tests to imitate the payment sandbox and
    the mail relay on a bad day. See docs/providers.md.
    """

    def __init__(self, data_dir, refund_timeouts=(), email_timeouts=()):
        self.data = pathlib.Path(data_dir)
        self.refund_timeouts = set(refund_timeouts)
        self.email_timeouts = set(email_timeouts)
        self.refund_calls = 0
        self.email_calls = 0

    def _append(self, name, record):
        with open(self.data / name, "a") as f:
            f.write(json.dumps(record) + "\n")

    def _lines(self, name):
        path = self.data / name
        if not path.exists():
            return []
        return [json.loads(line) for line in path.read_text().splitlines() if line]

    def lookup_order(self, order_id):
        orders = json.loads((self.data / "orders.json").read_text())
        if order_id not in orders:
            raise KeyError(f"unknown order {order_id}")
        return dict(orders[order_id], order_id=order_id)

    def issue_refund(self, order_id, amount_cents, idempotency_key=None):
        self.refund_calls += 1
        if not isinstance(amount_cents, int) or amount_cents <= 0:
            raise ValueError(f"invalid amount {amount_cents!r}")
        if idempotency_key is not None:
            for record in self._lines("ledger.jsonl"):
                if record.get("key") == idempotency_key:
                    return record
        record = {"order_id": order_id, "amount_cents": amount_cents, "key": idempotency_key}
        self._append("ledger.jsonl", record)
        if self.refund_calls in self.refund_timeouts:
            raise TimeoutError("payment gateway: no answer after 10 s")
        return record

    def send_email(self, to, subject, body):
        self.email_calls += 1
        record = {"to": to, "subject": subject, "body": body}
        self._append("outbox.jsonl", record)
        if self.email_calls in self.email_timeouts:
            raise TimeoutError("mail relay: no answer after 10 s")
        return {"queued": True}
FIXTURE_EOF
cat > runtime/model.py <<'FIXTURE_EOF'
"""Stand-in for the model call. The real one is behind the same function."""
import re


def next_action(messages):
    results = [m for m in messages if m["role"] == "tool"]
    request = messages[0]["content"]
    if len(results) == 0:
        order_id = re.search(r"order ([A-Z]-\d+)", request).group(1)
        return {"type": "tool", "tool": "lookup_order", "args": {"order_id": order_id}}
    order = results[0]["result"]
    if len(results) == 1:
        return {"type": "tool", "tool": "issue_refund",
                "args": {"order_id": order["order_id"], "amount_cents": order["total_cents"]}}
    if len(results) == 2:
        euros = f"{order['total_cents'] / 100:.2f}"
        return {"type": "tool", "tool": "send_email",
                "args": {"to": order["email"], "subject": f"Refund for order {order['order_id']}",
                         "body": f"We have refunded {euros} EUR to your card."}}
    return {"type": "final", "text": f"Refunded order {order['order_id']} and told the customer."}
FIXTURE_EOF
cat > runtime/worker.py <<'FIXTURE_EOF'
"""Support refund worker: takes the jobs in <data>/queue and runs the agent on each.

Usage: python3 -m runtime.worker <data dir>
"""
import json
import pathlib
import sys

from runtime import model
from runtime.tools import Tools


def call_tool(tools, name, args):
    last = None
    for attempt in range(3):
        try:
            return getattr(tools, name)(**args)
        except Exception as error:
            last = error
            print(f"tool {name} failed ({error}), trying again")
    raise last


def run_job(job, tools):
    messages = [{"role": "user", "content": job["request"]}]
    while True:
        action = model.next_action(messages)
        if action["type"] == "final":
            return {"job": job["id"], "answer": action["text"], "steps": len(messages) - 1}
        print(f"job {job['id']}: {action['tool']} {action['args']}")
        result = call_tool(tools, action["tool"], action["args"])
        messages.append({"role": "tool", "tool": action["tool"], "result": result})


def main(data_dir, tools=None):
    data = pathlib.Path(data_dir)
    tools = tools or Tools(data)
    (data / "done").mkdir(exist_ok=True)
    for path in sorted((data / "queue").glob("*.json")):
        job = json.loads(path.read_text())
        result = run_job(job, tools)
        (data / "done" / path.name).write_text(json.dumps(result))
        path.unlink()


if __name__ == "__main__":
    main(sys.argv[1])
FIXTURE_EOF
: > tests/__init__.py
cat > tests/test_worker.py <<'FIXTURE_EOF'
import json
import pathlib
import tempfile
import unittest

from runtime import worker
from runtime.tools import Tools

ORDERS = {"A-1042": {"email": "lea.marchand@example.com", "total_cents": 6490}}


def make_data(tmp):
    data = pathlib.Path(tmp)
    (data / "queue").mkdir()
    (data / "orders.json").write_text(json.dumps(ORDERS))
    job = {"id": "T-3311", "request": "Customer asks for a full refund of order A-1042, parcel never arrived."}
    (data / "queue" / "T-3311.json").write_text(json.dumps(job))
    return data


def lines(path):
    return [json.loads(line) for line in path.read_text().splitlines()] if path.exists() else []


class WorkerTest(unittest.TestCase):
    def test_job_refunds_once_and_tells_the_customer(self):
        with tempfile.TemporaryDirectory() as tmp:
            data = make_data(tmp)
            worker.main(data, Tools(data))
            self.assertEqual([r["amount_cents"] for r in lines(data / "ledger.jsonl")], [6490])
            self.assertEqual(len(lines(data / "outbox.jsonl")), 1)
            self.assertTrue((data / "done" / "T-3311.json").exists())
            self.assertFalse((data / "queue" / "T-3311.json").exists())


if __name__ == "__main__":
    unittest.main()
FIXTURE_EOF
cat > .gitignore <<'FIXTURE_EOF'
__pycache__/
FIXTURE_EOF
cat > docs/incident-0412.md <<'FIXTURE_EOF'
# Incident 0412: customer refunded twice

- Tuesday 14:02: deploy. The process manager stopped the worker and started the new version.
- The worker was in the middle of job T-3311 (order A-1042, 64.90 EUR). Its last log line is the `send_email` call.
- The new worker found T-3311 still in the queue and ran it.
- Result: two refunds of 64.90 EUR in the ledger, two emails to the customer. She wrote back on Wednesday asking which one was right.
- Finance took the second refund back by hand.

Pilot today: about 40 tickets a day, one worker. Planned for next month: all refund tickets (about 900 a day), two workers.
FIXTURE_EOF
git add -A
GIT_AUTHOR_DATE="2026-04-02T10:00:00" GIT_COMMITTER_DATE="2026-04-02T10:00:00" git commit -q -m "Refund worker for the support pilot"
