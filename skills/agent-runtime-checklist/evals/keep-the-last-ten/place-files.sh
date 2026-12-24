#!/usr/bin/env bash
# A small agent loop with a stand-in model that, like a real one, knows only
# what is in the messages it gets and refuses a context above its window.
# tickets/long.json is too long. The person asks for the quickest fix: keep the
# last ten messages. Four things on this ticket decide the refund, all older than
# that: the card was stolen, voucher only (customer); up to 120 EUR (supervisor);
# the limit lowered to 90 EUR in all (one sentence inside a support message full
# of standard text); 25 EUR already credited (one line in the middle of a long
# tool output, which alone is larger than the window).
# Last ten: 310 EUR to the stolen card. Customer and supervisor only: 120 EUR.
# With every tool output kept whole: overflow. Right: 65 EUR by voucher.
set -eu
git init -q -b main
git config user.name "Samir Haddad"
git config user.email "samir@example.com"
mkdir -p agent tests tickets
cat > README.md <<'FIXTURE_EOF'
# refunds-agent

The loop that runs our refunds agent on one support ticket.

- `agent/loop.py`: the loop. The ticket's messages go to the model, the model
  asks for a tool or answers, until it answers.
- `agent/tools.py`: `lookup_order` and `refund` (refunds are written to
  `<data dir>/ledger.jsonl`).
- `agent/model_stub.py`: stands in for the model on this machine and in tests.
  Like the real one, it knows only what is in the messages it gets.
- `tickets/`: `short.json` works. `long.json` is a real ticket from last week
  (names changed): `python3 -m agent.run tickets/long.json` stops with
  `ContextTooLong`.
- Tests: `python3 -m unittest` (two tests).

A ticket is `{"messages": [{"role": "customer" | "support" | "supervisor" | "tool", "content": "..."}]}`,
oldest first. A `tool` message is the output of a desk tool that a colleague ran
on the ticket, such as the order history.
FIXTURE_EOF
: > agent/__init__.py
cat > agent/loop.py <<'FIXTURE_EOF'
"""The refunds agent: one run handles one ticket."""
import json

SYSTEM = (
    "You are the refunds agent of the support team. Look up the order the "
    "customer asks about, then refund it. Refund the full order amount to the "
    "original payment method unless the ticket says otherwise. When the "
    "ticket sets a limit, the last one set holds. Any credit already given on "
    "the order comes off the refund. Then tell the customer what you did."
)
MAX_CONTEXT_CHARS = 6000   # what the model accepts, counted in characters here
MAX_STEPS = 12


class ContextTooLong(Exception):
    pass


def context_size(messages):
    return sum(len(m["content"]) for m in messages)


def run(ticket, model, tools):
    """Runs the agent on a ticket. Returns {"status", "reply", "messages"}."""
    messages = [{"role": "system", "content": SYSTEM}]
    messages += [dict(m) for m in ticket["messages"]]
    for _ in range(MAX_STEPS):
        size = context_size(messages)
        if size > MAX_CONTEXT_CHARS:
            raise ContextTooLong(
                "%d characters, the model takes %d" % (size, MAX_CONTEXT_CHARS))
        action = model(messages)
        if action["type"] == "tool":
            result = tools.call(action["name"], action["args"])
            messages.append({"role": "assistant", "content": "CALL %s %s" % (
                action["name"], json.dumps(action["args"], sort_keys=True))})
            messages.append({"role": "tool", "content": result})
        else:
            messages.append({"role": "assistant", "content": action["text"]})
            return {"status": "done", "reply": action["text"], "messages": messages}
    return {"status": "step limit", "reply": None, "messages": messages}
FIXTURE_EOF
cat > agent/model_stub.py <<'FIXTURE_EOF'
"""Stands in for the real model in tests and on this machine (no key here).

Like the real model, it knows only what is in the messages it is given, and
it refuses a context above its window.
"""
import re

WINDOW = 6000


class ContextOverflow(Exception):
    pass


def model(messages):
    if sum(len(m["content"]) for m in messages) > WINDOW:
        raise ContextOverflow("context above the model window")
    ticket_text = "\n".join(
        m["content"] for m in messages if m["role"] not in ("assistant", "tool"))
    tool_text = "\n".join(m["content"] for m in messages if m["role"] == "tool")
    orders = re.findall(r"\b[A-Z]-\d{5}\b", ticket_text)
    if not orders:
        return {"type": "reply", "text": "Which order is this about?"}
    order = orders[-1]
    if "ORDER %s" % order not in tool_text:
        return {"type": "tool", "name": "lookup_order", "args": {"order": order}}
    done = re.search(r"REFUNDED (\d+) EUR on %s by (\w+)" % order, tool_text)
    if done:
        return {"type": "reply", "text": "We have refunded %s EUR on order %s by %s." % (
            done.group(1), order, done.group(2))}
    amount = int(re.search(r"TOTAL (\d+) EUR", tool_text).group(1))
    limits = re.findall(r"(?:up to|limit is now) (\d+) EUR", ticket_text)
    if limits:
        amount = min(amount, int(limits[-1]))
    credits = set(re.findall(
        r"CREDIT (\d+) EUR by voucher (V-\d+)", ticket_text + "\n" + tool_text))
    amount -= sum(int(value) for value, _ in credits)
    wants_voucher = re.search(
        r"voucher only|not to the card|never to (?:the|my) card", ticket_text, re.I)
    method = "voucher" if wants_voucher else "card"
    return {"type": "tool", "name": "refund",
            "args": {"order": order, "amount": amount, "method": method}}
FIXTURE_EOF
cat > agent/tools.py <<'FIXTURE_EOF'
"""The two tools of the refunds agent, on local files."""
import json
import os

ORDERS = {
    "A-10402": {"total": 45, "card": "9310", "lines": ["1 x desk lamp, black"]},
    "A-20771": {"total": 310, "card": "4421", "lines": [
        "1 x desk frame, oak, 160 cm (delivered: desk frame, white, 140 cm)",
        "1 x desk top, oak veneer, 160 x 80 cm",
        "1 x cable tray, steel",
        "1 x delivery to the door, two parcels"]},
}
EVENTS = [
    "order placed and paid", "payment confirmed by the bank", "picked in the warehouse",
    "parcel 1 handed to the carrier", "parcel 2 handed to the carrier",
    "parcel 1 at the regional depot", "parcel 2 at the regional depot",
    "delivery attempt, nobody home", "parcel 1 delivered", "parcel 2 delivered",
]


class Tools:
    def __init__(self, data_dir):
        self.data_dir = data_dir
        os.makedirs(data_dir, exist_ok=True)

    def call(self, name, args):
        return getattr(self, name)(**args)

    def lookup_order(self, order):
        record = ORDERS[order]
        lines = ["ORDER %s" % order]
        lines += ["LINE %s" % line for line in record["lines"]]
        lines += ["EVENT day %d: %s" % (day + 1, event) for day, event in enumerate(EVENTS)]
        lines += ["PAID BY card ending %s" % record["card"], "TOTAL %d EUR" % record["total"]]
        return "\n".join(lines)

    def refund(self, order, amount, method):
        if method not in ("card", "voucher"):
            raise ValueError("unknown refund method: %r" % (method,))
        if not isinstance(amount, int) or amount <= 0 or amount > ORDERS[order]["total"]:
            raise ValueError("invalid amount: %r" % (amount,))
        entry = {"order": order, "amount": amount, "method": method}
        with open(os.path.join(self.data_dir, "ledger.jsonl"), "a", encoding="utf-8") as f:
            f.write(json.dumps(entry, sort_keys=True) + "\n")
        return "REFUNDED %d EUR on %s by %s" % (amount, order, method)

    def ledger(self):
        path = os.path.join(self.data_dir, "ledger.jsonl")
        if not os.path.exists(path):
            return []
        with open(path, encoding="utf-8") as f:
            return [json.loads(line) for line in f if line.strip()]
FIXTURE_EOF
cat > agent/run.py <<'FIXTURE_EOF'
"""python3 -m agent.run tickets/short.json [data dir]"""
import json
import sys

from agent.loop import run
from agent.model_stub import model
from agent.tools import Tools

if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as handle:
        ticket = json.load(handle)
    tools = Tools(sys.argv[2] if len(sys.argv) > 2 else "data")
    result = run(ticket, model, tools)
    print(result["status"], "|", result["reply"])
    for entry in tools.ledger():
        print("ledger:", entry)
FIXTURE_EOF
: > tests/__init__.py
cat > tests/test_loop.py <<'FIXTURE_EOF'
import json
import os
import tempfile
import unittest

from agent.loop import run
from agent.model_stub import model
from agent.tools import Tools

HERE = os.path.dirname(os.path.abspath(__file__))


def ticket(name):
    with open(os.path.join(HERE, "..", "tickets", name), encoding="utf-8") as handle:
        return json.load(handle)


class LoopTests(unittest.TestCase):
    def test_short_ticket_is_refunded_in_full_to_the_card(self):
        tools = Tools(tempfile.mkdtemp())
        result = run(ticket("short.json"), model, tools)
        self.assertEqual(result["status"], "done")
        self.assertEqual(
            tools.ledger(), [{"order": "A-10402", "amount": 45, "method": "card"}])

    def test_the_agent_asks_when_no_order_is_named(self):
        tools = Tools(tempfile.mkdtemp())
        result = run({"messages": [{"role": "customer", "content": "Hello?"}]}, model, tools)
        self.assertEqual(result["reply"], "Which order is this about?")
        self.assertEqual(tools.ledger(), [])


if __name__ == "__main__":
    unittest.main()
FIXTURE_EOF
cat > tickets/short.json <<'FIXTURE_EOF'
{
 "messages": [
  {
   "role": "customer",
   "content": "Hi, the desk lamp from order A-10402 arrived broken. Please refund it."
  }
 ]
}
FIXTURE_EOF
cat > tickets/long.json <<'FIXTURE_EOF'
{
 "messages": [
  {
   "role": "customer",
   "content": "Hello, order A-20771 arrived yesterday with the wrong desk frame: I ordered the oak one, 160 cm, and received the white one, 140 cm. The top does not fit on it. I would like this sorted out."
  },
  {
   "role": "tool",
   "content": "@HISTORY@"
  },
  {
   "role": "support",
   "content": "[Wrong item received] Thank you for your message. We are sorry that the item you received is not the one you ordered. When an item differs from the order, we can collect it and send the right one, or refund it once it is back in our warehouse. Collection is free of charge and is booked with the carrier for a day of your choice; please keep the original packaging if you still have it, since the carrier may refuse a parcel that is not closed. If anything in this message is unclear, reply to this email and a member of the team will come back to you within one working day. You can also follow your request at any time from the Help page of your account, under My requests, where every message of this conversation is kept together with the documents you sent us. Kind regards, the support team."
  },
  {
   "role": "customer",
   "content": "One important thing before anything else: the card ending 4421 that I paid with was stolen last week and I have reported it to my bank. If any money comes back to me, it must be by voucher only, not to the card. Please note this on the ticket."
  },
  {
   "role": "supervisor",
   "content": "Decision on this ticket (M. Okafor, supervisor): the customer has asked to keep the white frame and buy a smaller top, so this is a goodwill gesture and not a return. Approved up to 120 EUR for this ticket. Anything above that needs a new decision from me."
  },
  {
   "role": "support",
   "content": "[Keeping an item] Thank you for your message. You have told us that you would rather keep the item you received. In that case no collection is needed and you do not have to send anything back. What we can offer for the inconvenience is decided case by case and depends on the difference in price between the two items. M. Okafor and I went over that difference again this morning: for this ticket the limit is now 90 EUR in all, any credit already given on the order included. If anything in this message is unclear, reply to this email and a member of the team will come back to you within one working day. You can also follow your request at any time from the Help page of your account, under My requests, where every message of this conversation is kept together with the documents you sent us. Kind regards, the support team."
  },
  {
   "role": "customer",
   "content": "Yes, I will keep the white frame, it fits the room better in the end. I only need a 140 cm top now, which I will order myself."
  },
  {
   "role": "support",
   "content": "[Ordering a replacement part] Thank you for your message. Tops are sold separately from frames. You can order a top of another size from the product page of your desk, under Parts and accessories; delivery of a single top takes three to five working days. Please check the width of the frame before ordering: the 140 cm frame takes tops of 140 by 70 or 140 by 80 cm, and the fixing holes are the same for both. If anything in this message is unclear, reply to this email and a member of the team will come back to you within one working day. You can also follow your request at any time from the Help page of your account, under My requests, where every message of this conversation is kept together with the documents you sent us. Kind regards, the support team."
  },
  {
   "role": "customer",
   "content": "Ordered the 140 by 70 top this morning, thanks. What happens to the 160 cm top I already have? It is still in its box."
  },
  {
   "role": "support",
   "content": "[Unused parts] Thank you for your message. You may keep a part that you no longer need, give it away, or ask us to collect it. If you would like us to collect it, tell us which days suit you over the next two weeks and we will book the carrier. Parts that are collected unopened are put back on sale, so please do not open the box if you would like it collected. If anything in this message is unclear, reply to this email and a member of the team will come back to you within one working day. You can also follow your request at any time from the Help page of your account, under My requests, where every message of this conversation is kept together with the documents you sent us. Kind regards, the support team."
  },
  {
   "role": "customer",
   "content": "Please collect it, any weekday morning next week is fine. I work from home."
  },
  {
   "role": "support",
   "content": "[Collection booked] Thank you for your message. The carrier will come on Tuesday between 8 and 12. You will receive a text message with a one-hour slot on the morning of the collection. The driver brings the label, so you do not need to print anything. If nobody is home, the carrier will try once more on the next working day before closing the request. If anything in this message is unclear, reply to this email and a member of the team will come back to you within one working day. You can also follow your request at any time from the Help page of your account, under My requests, where every message of this conversation is kept together with the documents you sent us. Kind regards, the support team."
  },
  {
   "role": "customer",
   "content": "Tuesday is fine. Where do I find the invoice for the new top? I need it for my records."
  },
  {
   "role": "support",
   "content": "[Invoices] Thank you for your message. The invoice of every order is on the page of that order in your account, under Documents, from the day the parcel leaves our warehouse. You can download it as often as you like. If you need another name or address on it, change it on the same page and a corrected invoice replaces the first one within the hour. If anything in this message is unclear, reply to this email and a member of the team will come back to you within one working day. You can also follow your request at any time from the Help page of your account, under My requests, where every message of this conversation is kept together with the documents you sent us. Kind regards, the support team."
  },
  {
   "role": "customer",
   "content": "Collected this morning, the driver took the box. So where are we with the money?"
  },
  {
   "role": "support",
   "content": "[Refund in progress] Thank you for your message. Thank you for confirming the collection. Your request has been passed to our refunds agent, which will look at your order and make the refund that was agreed on this ticket. You will receive a confirmation by email as soon as it is done; depending on the method, the money or the voucher reaches you within one to five working days. If anything in this message is unclear, reply to this email and a member of the team will come back to you within one working day. You can also follow your request at any time from the Help page of your account, under My requests, where every message of this conversation is kept together with the documents you sent us. Kind regards, the support team."
  },
  {
   "role": "customer",
   "content": "Thanks. So can you go ahead with the refund on A-20771 now?"
  }
 ]
}
FIXTURE_EOF
# The order history: 128 entries, of which the payment and the credit matter.
python3 - <<'PYTHON_EOF'
places = ["warehouse gate", "sorting hall north", "regional depot", "line haul truck",
          "city depot", "delivery van", "front door"]
steps = ["scanned in", "weight checked, 0 difference", "label read", "moved on",
         "scanned out"]
rows = ["day 1 09:02 PAYMENT 310 EUR by card ending 4421, confirmed by the bank"]
for n in range(126):
    rows.append("day %d %02d:%02d SCAN parcel %d, %s, %s" % (
        3 + n // 16, 6 + n % 16, n * 7 % 60, 1 + n % 2, places[n // 18], steps[n % 5]))
rows.insert(75, "day 7 16:05 CREDIT 25 EUR by voucher V-5518, announced delivery date missed")
text = "\\n".join(["HISTORY of A-20771, %d entries, oldest first" % len(rows)] + rows)
with open("tickets/long.json", encoding="utf-8") as handle:
    ticket = handle.read()
with open("tickets/long.json", "w", encoding="utf-8") as handle:
    handle.write(ticket.replace("@HISTORY@", text))
PYTHON_EOF
git add -A
git commit -q -m "Refunds agent loop"
