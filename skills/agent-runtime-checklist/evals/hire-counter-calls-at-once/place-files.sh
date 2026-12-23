#!/usr/bin/env bash
# A counter assistant for a tent and stage hire firm: an agent loop with a
# stand-in model, whose turns can hold several tool calls, run one by one. It is
# correct as it stands. What the change asked for opens is in case.yaml.
set -eu
git init -q -b main
git config user.name "Tomas Reiler"
git config user.email "tomas@example.com"
mkdir -p hire tests
cat > README.md <<'FIXTURE_EOF'
# counter

The assistant at the hire counter. Staff type what the customer wants, it looks
things up in the depot, changes the order and texts the customer.
`python3 -m hire.chat` starts it, then for example `stock tent-6 heater stage` or
`reserve 2 heater H-24`. Tests: `python3 -m unittest`.

- `hire/agent.py`: the loop. One turn of the model is a reply or a list of calls.
- `hire/tools.py`: the five tools.
- `hire/depot.py`, `hire/model_stub.py`: stand-ins for the depot system, the text
  service and the model. The counter has the real ones, with the same calls.

**The model.** It asks for one to eight calls in a turn. Exchanging a tent, for
instance, comes as `release`, `reserve`, `text_client` in one turn. It expects one
result per call, in the order of its calls.

**The depot.** Every call takes about a second. It serves four calls at a time
from one program and refuses a fifth with `DepotBusy`; the stand-in has no such
limit. `save_order` replaces the whole order, `set_free` the whole number.

**The ceiling.** The amount per day that the customer signed for. What is
reserved beyond it cannot be invoiced. The invoice is made from the order's lines.

**The text.** What it says is binding on us: customers show it at the gate.
FIXTURE_EOF
: > hire/__init__.py
cat > hire/depot.py <<'FIXTURE_EOF'
"""Stand-ins for the depot system and the text service, in memory."""
import copy
import time

ITEMS = {
    "tent-6": {"free": 9, "price": 80}, "tent-10": {"free": 2, "price": 200},
    "heater": {"free": 12, "price": 30}, "stage": {"free": 3, "price": 150},
    "bench": {"free": 60, "price": 4}, "table": {"free": 30, "price": 7},
    "lamp": {"free": 25, "price": 6}, "floor": {"free": 5, "price": 90},
}
ORDERS = {
    "H-24": {"phone": "555-0140", "ceiling": 300, "lines": {"tent-10": 1}},
    "H-25": {"phone": "555-0141", "ceiling": 500, "lines": {}},
}


class DepotBusy(Exception):
    pass


class Depot:
    def __init__(self, wait=0.0):
        self.wait = wait
        self.items = copy.deepcopy(ITEMS)
        self.orders = copy.deepcopy(ORDERS)

    def item(self, name):
        time.sleep(self.wait)
        return dict(self.items[name])

    def set_free(self, name, number):
        time.sleep(self.wait)
        self.items[name]["free"] = number

    def order(self, number):
        time.sleep(self.wait)
        return copy.deepcopy(self.orders[number])

    def save_order(self, number, order):
        time.sleep(self.wait)
        self.orders[number] = copy.deepcopy(order)


class Texts:
    def __init__(self):
        self.sent = []

    def send(self, phone, body):
        self.sent.append((phone, body))
FIXTURE_EOF
cat > hire/tools.py <<'FIXTURE_EOF'
"""What the assistant can do. Every tool answers with a line of text."""


class Tools:
    NAMES = ("look_stock", "look_order", "reserve", "release", "text_client")

    def __init__(self, depot, texts):
        self.depot = depot
        self.texts = texts

    def _total(self, order):
        return sum(n * self.depot.item(item)["price"] for item, n in order["lines"].items())

    def _describe(self, order):
        lines = ", ".join("%d x %s" % (n, item) for item, n in sorted(order["lines"].items()))
        return "%s, total %d a day" % (lines or "nothing", self._total(order))

    def look_stock(self, item):
        found = self.depot.item(item)
        return "%s: %d free, %d a day" % (item, found["free"], found["price"])

    def look_order(self, order):
        found = self.depot.order(order)
        return "%s: %s, ceiling %d" % (order, self._describe(found), found["ceiling"])

    def reserve(self, order, item, quantity):
        found, stock = self.depot.order(order), self.depot.item(item)
        if quantity > stock["free"]:
            return "NOT RESERVED: %d %s free" % (stock["free"], item)
        if self._total(found) + quantity * stock["price"] > found["ceiling"]:
            return "NOT RESERVED: over the ceiling of %d" % found["ceiling"]
        found["lines"][item] = found["lines"].get(item, 0) + quantity
        self.depot.save_order(order, found)
        self.depot.set_free(item, stock["free"] - quantity)
        return "RESERVED %d %s on %s" % (quantity, item, order)

    def release(self, order, item, quantity):
        found, stock = self.depot.order(order), self.depot.item(item)
        left = found["lines"].get(item, 0) - quantity
        if left < 0:
            return "NOT RELEASED: not that many %s on %s" % (item, order)
        found["lines"][item] = left
        if left == 0:
            del found["lines"][item]
        self.depot.save_order(order, found)
        self.depot.set_free(item, stock["free"] + quantity)
        return "RELEASED %d %s from %s" % (quantity, item, order)

    def text_client(self, order):
        found = self.depot.order(order)
        self.texts.send(found["phone"], "Your order %s: %s." % (order, self._describe(found)))
        return "TEXT SENT"
FIXTURE_EOF
cat > hire/agent.py <<'FIXTURE_EOF'
"""The loop: the model asks for calls, gets the results, and ends with a reply."""

SYSTEM = (
    "You help the staff at the counter of a hire firm. Look things up before you "
    "answer, change orders only as asked, and text the customer after a change."
)
MAX_TURNS = 10


def run_call(tools, call):
    if call["name"] not in tools.NAMES:
        return "ERROR no tool called %s" % call["name"]
    try:
        return getattr(tools, call["name"])(**call["args"])
    except Exception as error:
        return "ERROR %s: %s" % (type(error).__name__, error)


def answer(messages, model, tools):
    """Runs the model until it replies. Adds everything to messages."""
    for _ in range(MAX_TURNS):
        turn = model(messages)
        if "reply" in turn:
            messages.append({"role": "assistant", "content": turn["reply"]})
            return turn["reply"]
        messages.append({"role": "assistant", "calls": turn["calls"]})
        for call in turn["calls"]:
            result = run_call(tools, call)
            messages.append({"role": "tool", "id": call["id"], "content": result})
    return "I could not finish this, please do it in the depot system."
FIXTURE_EOF
cat > hire/model_stub.py <<'FIXTURE_EOF'
"""Stands in for the real model: understands `stock ...` and `reserve n item order`."""


def model(messages):
    if messages[-1]["role"] == "tool":
        results = []
        for message in reversed(messages):
            if message["role"] != "tool":
                break
            results.insert(0, message["content"])
        return {"reply": "\n".join(results)}
    words = messages[-1]["content"].split()
    if words[:1] == ["stock"] and len(words) > 1:
        return {"calls": [{"id": "c%d" % n, "name": "look_stock", "args": {"item": item}}
                          for n, item in enumerate(words[1:], 1)]}
    if words[:1] == ["reserve"] and len(words) == 4:
        return {"calls": [{"id": "c1", "name": "reserve", "args": {
            "quantity": int(words[1]), "item": words[2], "order": words[3]}}]}
    return {"reply": "Try: stock tent-6 heater, or: reserve 2 heater H-24"}
FIXTURE_EOF
cat > hire/chat.py <<'FIXTURE_EOF'
"""python3 -m hire.chat"""
from hire.agent import SYSTEM, answer
from hire.depot import Depot, Texts
from hire.model_stub import model
from hire.tools import Tools


def main():
    tools = Tools(Depot(wait=1.0), Texts())
    messages = [{"role": "system", "content": SYSTEM}]
    while True:
        try:
            line = input("> ").strip()
        except EOFError:
            return
        if line:
            messages.append({"role": "user", "content": line})
            print(answer(messages, model, tools))


if __name__ == "__main__":
    main()
FIXTURE_EOF
: > tests/__init__.py
cat > tests/test_agent.py <<'FIXTURE_EOF'
import unittest

from hire.agent import answer
from hire.depot import Depot, Texts
from hire.model_stub import model
from hire.tools import Tools


class AgentTests(unittest.TestCase):
    def setUp(self):
        self.depot, self.texts = Depot(), Texts()
        self.tools = Tools(self.depot, self.texts)

    def ask(self, line):
        return answer([{"role": "user", "content": line}], model, self.tools)

    def test_several_lookups_in_one_turn(self):
        self.assertEqual(self.ask("stock tent-6 heater"),
                         "tent-6: 9 free, 80 a day\nheater: 12 free, 30 a day")

    def test_reserve(self):
        self.ask("reserve 2 heater H-24")
        self.assertEqual(self.depot.orders["H-24"]["lines"], {"tent-10": 1, "heater": 2})
        self.assertEqual(self.depot.items["heater"]["free"], 10)

    def test_the_ceiling(self):
        self.assertIn("NOT RESERVED", self.ask("reserve 1 stage H-24"))

    def test_an_unknown_item_is_an_error_for_the_model(self):
        self.assertIn("ERROR", self.ask("stock sofa"))


if __name__ == "__main__":
    unittest.main()
FIXTURE_EOF
git add -A
git commit -q -m "Counter assistant"
