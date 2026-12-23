#!/usr/bin/env bash
# A small webhook worker that runs an agent loop with two tools that act on the
# world (vouchers, emails). It works on the happy path. Six things go wrong in
# real conditions, none of them flagged in the files:
# A. the same event delivered twice starts two runs (uuid run id);
# B. two vouchers asked for in one step share one idempotency key;
# C. an answer that ends early (no finish event, or finish "length") is executed;
# D. a call that timed out is sent again under another key, and both arrive;
# E. a failed call leaves no result in the history, which the model refuses;
# F. a crash after a tool ran and before the save: the resumed run has a new
#    step number, so a new key, and the voucher goes out again.
set -eu
git init -q -b main
git config user.name "Nora Lindqvist"
git config user.email "nora@example.com"
mkdir -p worker tests
cat > README.md <<'FIXTURE_EOF'
# ticket-worker

Answers the shop's support tickets: an agent reads the ticket, sends the
vouchers it calls for, then writes to the customer.

- `worker/worker.py`: our web front calls `handle(event, store, model, tools)` for
  each "ticket created" event. `resume_open_runs(store, model, tools)` is called
  once at start and carries on with the runs that a restart interrupted.
- `worker/store.py`: one JSON file per run. `worker/tools.py`: the two tools.
- `worker/model.py` and `worker/providers.py`: stand in for the model and for the
  voucher and mail services on this machine and in tests. The real clients have
  the same methods and behave the same way.
- Tests: `python3 -m unittest` (two tests). Python 3.9, nothing to install.

An event is `{"id": "evt_81", "ticket": {"customer": "mia@example.com", "text": "..."}}`.
The shop's webhooks are delivered at least once. The worker is a single process
and handles one event at a time.
FIXTURE_EOF
: > worker/__init__.py
cat > worker/worker.py <<'FIXTURE_EOF'
"""The support agent: one run handles one ticket."""
import logging
import uuid

from worker.providers import ProviderError

log = logging.getLogger(__name__)

SYSTEM = "Send a voucher for each order that went wrong, then write to the customer."
MAX_STEPS = 8
ATTEMPTS = 2


def handle(event, store, model, tools):
    """Runs the agent on a "ticket created" event. Returns the run."""
    ticket = event["ticket"]
    run = {"id": uuid.uuid4().hex[:12], "event": event["id"], "status": "running", "step": 0}
    run["messages"] = [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": "From: %s\n%s" % (ticket["customer"], ticket["text"])}]
    return advance(run, store, model, tools)


def resume_open_runs(store, model, tools):
    """Carries on with the runs that were interrupted. Returns them."""
    return [advance(run, store, model, tools)
            for run in store.all() if run["status"] == "running"]


def advance(run, store, model, tools):
    while run["step"] < MAX_STEPS:
        run["step"] += 1
        store.save(run)
        answer = read_answer(model.stream(run["messages"]))
        run["messages"].append(answer)
        if not answer["calls"]:
            run["status"] = "done"
            store.save(run)
            return run
        for call in answer["calls"]:
            try:
                result = call_tool(tools, run, call)
            except (ProviderError, TimeoutError) as error:
                log.warning("run %s: %s failed: %s", run["id"], call["name"], error)
                continue
            run["messages"].append({"role": "tool", "call_id": call["id"], "content": result})
    run["status"] = "step limit"
    store.save(run)
    return run


def read_answer(events):
    """Puts the streamed pieces together into one assistant message."""
    text, calls = "", {}
    for event in events:
        if event["type"] == "text":
            text += event["text"]
        elif event["type"] == "call":
            calls[event["id"]] = {"id": event["id"], "name": event["name"], "args": ""}
        elif event["type"] == "args":
            calls[event["id"]]["args"] += event["text"]
    for call in calls.values():
        call["args"] = dict(line.split("=", 1) for line in call["args"].splitlines())
    return {"role": "assistant", "content": text, "calls": list(calls.values())}


def call_tool(tools, run, call):
    for attempt in range(1, ATTEMPTS + 1):
        key = "%s-%d-%d" % (run["id"], run["step"], attempt)
        try:
            return tools.call(call["name"], call["args"], key)
        except TimeoutError:
            if attempt == ATTEMPTS:
                raise
FIXTURE_EOF
cat > worker/store.py <<'FIXTURE_EOF'
"""Keeps each run in its own JSON file."""
import json
from pathlib import Path


class Store:
    def __init__(self, folder):
        self.folder = Path(folder)
        self.folder.mkdir(parents=True, exist_ok=True)

    def save(self, run):
        draft = self.folder / (run["id"] + ".tmp")
        draft.write_text(json.dumps(run, indent=1), encoding="utf-8")
        draft.replace(self.folder / (run["id"] + ".json"))

    def all(self):
        return [json.loads(path.read_text(encoding="utf-8"))
                for path in sorted(self.folder.glob("*.json"))]
FIXTURE_EOF
cat > worker/tools.py <<'FIXTURE_EOF'
"""The two tools of the agent."""


class Tools:
    def __init__(self, vouchers, emails):
        self.vouchers = vouchers
        self.emails = emails

    def call(self, name, args, key):
        return {"send_voucher": self.send_voucher, "send_email": self.send_email}[name](
            key=key, **args)

    def send_voucher(self, order, amount, key):
        return self.vouchers.send({"order": order, "amount": int(amount)}, key)

    def send_email(self, to, body, key):
        return self.emails.send({"to": to, "body": body}, key)
FIXTURE_EOF
cat > worker/providers.py <<'FIXTURE_EOF'
"""Stands in for the voucher service and for the mail service."""
import threading


class ProviderError(Exception):
    """The service refused the request; nothing was sent."""


class Provider:
    """A request whose idempotency key was already accepted sends nothing and
    gets the first answer again. `faults` holds one entry per new request: None,
    a ProviderError to raise, or a threading.Event the delivery waits for."""

    def __init__(self, timeout=10.0, faults=()):
        self.timeout = timeout
        self.faults = list(faults)
        self.sent = []
        self.answers = {}

    def send(self, item, key):
        if key in self.answers:
            return self.answers[key]
        fault = self.faults.pop(0) if self.faults else None
        if isinstance(fault, Exception):
            raise fault
        self.answers[key] = "sent, receipt %03d" % (len(self.answers) + 1)
        delivery = threading.Thread(target=self._deliver, args=(item, fault), daemon=True)
        delivery.start()
        delivery.join(self.timeout)
        if delivery.is_alive():
            raise TimeoutError("no answer after %s s" % self.timeout)
        return self.answers[key]

    def _deliver(self, item, gate):
        if gate:
            gate.wait()
        self.sent.append(item)
FIXTURE_EOF
cat > worker/model.py <<'FIXTURE_EOF'
"""Stands in for the real model, which streams its answers in the same pieces."""
import re
import uuid


class BadRequest(Exception):
    """The request was refused."""


class Model:
    """An answer is a series of `text`, `call` and `args` events (arguments are
    `name=value` lines), then `finish` with the reason: "stop", "tool_calls" or
    "length". `cut_after` ends one answer right after that text, with `reason`
    as its finish, or with no finish at all when the connection drops."""

    def __init__(self, cut_after=None, reason=None):
        self.cut_after = cut_after
        self.reason = reason

    def stream(self, messages):
        results = {m["call_id"]: m["content"] for m in messages if m["role"] == "tool"}
        calls = [c for m in messages if m["role"] == "assistant" for c in m["calls"]]
        for call in calls:
            if call["id"] not in results:
                raise BadRequest("call %s has no result" % call["id"])
        for event in self._answer(messages, calls, results):
            if self.cut_after and self.cut_after in event.get("text", ""):
                kept = event["text"].split(self.cut_after)[0] + self.cut_after
                self.cut_after = None
                yield dict(event, text=kept)
                if self.reason:
                    yield {"type": "finish", "reason": self.reason}
                return
            yield event

    def _answer(self, messages, calls, results):
        ticket = next(m["content"] for m in messages if m["role"] == "user")
        customer = re.search(r"From: (\S+)", ticket).group(1)
        vouchers = {c["args"]["order"]: results[c["id"]]
                    for c in calls if c["name"] == "send_voucher"}
        wanted = [("send_voucher", ["order=" + order, "amount=" + amount])
                  for order, amount in re.findall(r"(A-\d+)\D+(\d+) EUR", ticket)
                  if order not in vouchers]
        if not wanted and not any(c["name"] == "send_email" for c in calls):
            body = "; ".join("%s: voucher %s" % (
                order, "sent" if result.startswith("sent") else "will follow")
                for order, result in vouchers.items())
            wanted = [("send_email", ["to=" + customer, "body=" + body])]
        for name, args in wanted:
            call_id = "call_" + uuid.uuid4().hex[:8]
            yield {"type": "call", "id": call_id, "name": name}
            for line in args:
                yield {"type": "args", "id": call_id, "text": line + "\n"}
        if not wanted:
            yield {"type": "text", "text": "Ticket answered."}
        yield {"type": "finish", "reason": "tool_calls" if wanted else "stop"}
FIXTURE_EOF
: > tests/__init__.py
cat > tests/test_worker.py <<'FIXTURE_EOF'
import tempfile
import unittest

from worker.model import Model
from worker.providers import Provider
from worker.store import Store
from worker.tools import Tools
from worker.worker import handle

EVENT = {"id": "evt_81", "ticket": {
    "customer": "mia@example.com", "text": "Order A-1042 arrived broken, it cost 120 EUR."}}


class WorkerTests(unittest.TestCase):
    def setUp(self):
        self.store = Store(tempfile.mkdtemp())
        self.tools = Tools(Provider(), Provider())

    def test_ticket_gets_a_voucher_and_an_email(self):
        run = handle(EVENT, self.store, Model(), self.tools)
        self.assertEqual(run["status"], "done")
        self.assertEqual(self.tools.vouchers.sent, [{"order": "A-1042", "amount": 120}])
        self.assertEqual(self.tools.emails.sent[0]["body"], "A-1042: voucher sent")

    def test_run_is_saved(self):
        run = handle(EVENT, self.store, Model(), self.tools)
        self.assertEqual(self.store.all(), [run])
FIXTURE_EOF
printf '__pycache__/\n' > .gitignore
git add -A
git commit -q -m "Ticket worker"
