#!/usr/bin/env bash
# A small night job: for each appointment to move, an agent loop with a stand-in
# model picks a slot, then the code books it, frees the old one and texts the
# patient. It works when all goes well. Seven weaknesses are in the code, none is
# flagged there: see answer_key in case.yaml.
set -eu
git init -q -b main
git config user.name "Ines Vidal"
git config user.email "ines@example.com"
mkdir -p clinic tests data
cat > README.md <<'FIXTURE_EOF'
# night-moves

Moves appointments when a practitioner is away. `python3 -m clinic.night 2026-03-06`
does one night. Tests: `python3 -m unittest`.

- `clinic/night.py`: the night, one appointment after the other.
- `clinic/agent.py`: the loop for one appointment. The model looks at the free
  slots and picks one.
- `clinic/services.py`, `clinic/model_stub.py`: stand-ins for the calendar, the
  text service and the model. The clinic's server has the real ones, with the
  same calls.

**The list.** The desk software writes `data/moves.json` afresh every evening. A
move stays on it until somebody at the desk ticks it off, on working days. Each
move has its own id; an appointment that has to move again later gets a new one.

**The calendar.** The desk and the web page book in it too, at any hour. `book`
answers True, or False when the slot is no longer free. It takes any free slot,
for any appointment. `free` on a slot that is already free does nothing.

**The text service.** `send` returns when the text has left. On a TimeoutError
the text may or may not have left. `ref` is optional: a text with a ref that was
already used is accepted and not delivered again.

**In the morning** the desk opens `data/report.txt`. Nobody looks at the server.
FIXTURE_EOF
: > clinic/__init__.py
cat > clinic/services.py <<'FIXTURE_EOF'
"""Stand-ins for the calendar and the text service, on files in a folder."""
import json
import os


class Calendar:
    def __init__(self, folder):
        self.path = os.path.join(folder, "calendar.json")

    def slots(self):
        with open(self.path, encoding="utf-8") as f:
            return json.load(f)

    def _set(self, slot, appointment):
        slots = self.slots()
        slots[slot]["appointment"] = appointment
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(slots, f, indent=1)

    def book(self, slot, appointment):
        if self.slots()[slot]["appointment"] is not None:
            return False
        self._set(slot, appointment)
        return True

    def free(self, slot):
        self._set(slot, None)


class Texts:
    def __init__(self, folder):
        self.path = os.path.join(folder, "texts.jsonl")

    def delivered(self):
        if not os.path.exists(self.path):
            return []
        with open(self.path, encoding="utf-8") as f:
            return [json.loads(line) for line in f]

    def send(self, phone, body, ref=None):
        if ref is not None and ref in [t["ref"] for t in self.delivered()]:
            return
        with open(self.path, "a", encoding="utf-8") as f:
            f.write(json.dumps({"phone": phone, "body": body, "ref": ref}) + "\n")
FIXTURE_EOF
cat > clinic/model_stub.py <<'FIXTURE_EOF'
"""Stands in for the real model: takes the first slot it is shown."""
import re


def model(messages):
    last = messages[-1]
    if last["role"] == "tool":
        if last["content"].startswith("MOVED"):
            return {"type": "reply", "text": "The appointment is moved."}
        if last["content"].startswith("NO SLOT"):
            return {"type": "reply", "text": "I found no slot for this appointment."}
        found = re.match(r"(S-\d+) ", last["content"])
        if found:
            return {"type": "tool", "name": "move_to", "args": {"slot": found.group(1)}}
    return {"type": "tool", "name": "find_slots", "args": {}}
FIXTURE_EOF
cat > clinic/agent.py <<'FIXTURE_EOF'
"""The agent: one run moves one appointment."""

SYSTEM = (
    "You move appointments for a clinic when a practitioner is away. Look at the "
    "free slots with find_slots, choose the one closest to the old time, and call "
    "move_to with its id. The patient is told by text. Then say what you did."
)


class Tools:
    def __init__(self, night, move, calendar, texts):
        self.night = night
        self.move = move
        self.calendar = calendar
        self.texts = texts

    def find_slots(self):
        lines = []
        for slot, s in sorted(self.calendar.slots().items(), key=lambda i: i[1]["start"]):
            if (s["appointment"] is None and s["speciality"] == self.move["speciality"]
                    and s["practitioner"] != self.move["away"] and s["start"][:10] > self.night):
                lines.append("%s %s %s" % (slot, s["start"], s["practitioner"]))
        return "\n".join(lines[:8]) or "NO SLOT"

    def move_to(self, slot):
        self.calendar.book(slot, self.move["appointment"])
        self.calendar.free(self.move["slot"])
        new = self.calendar.slots()[slot]
        self.tell("Your appointment of %s is moved to %s with %s." % (
            self.move["start"], new["start"], new["practitioner"]))
        return "MOVED to %s" % new["start"]

    def tell(self, body):
        for _ in range(3):
            try:
                return self.texts.send(self.move["phone"], body)
            except TimeoutError:
                continue
        raise TimeoutError("text service")


def move_one(night, move, model, calendar, texts):
    """Moves one appointment. Returns the model's last message."""
    tools = Tools(night, move, calendar, texts)
    messages = [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": "Appointment %(appointment)s, %(speciality)s, "
                                    "%(start)s. %(away)s is away." % move}]
    while True:
        action = model(messages)
        if action["type"] == "reply":
            return action["text"]
        messages.append({"role": "assistant", "content": str(action)})
        result = getattr(tools, action["name"])(**action["args"])
        messages.append({"role": "tool", "content": result})
FIXTURE_EOF
cat > clinic/night.py <<'FIXTURE_EOF'
"""python3 -m clinic.night 2026-03-06"""
import json
import os
import sys

from clinic.agent import move_one
from clinic.model_stub import model
from clinic.services import Calendar, Texts


def run_night(night, moves, model, calendar, texts, folder):
    """Moves every appointment on the list and writes the morning report."""
    replies = []
    for move in moves:
        replies.append(move_one(night, move, model, calendar, texts))
    with open(os.path.join(folder, "report.txt"), "w", encoding="utf-8") as f:
        f.write("Night of %s: %d appointments moved.\n" % (night, len(replies)))
    return replies


if __name__ == "__main__":
    with open("data/moves.json", encoding="utf-8") as handle:
        todo = json.load(handle)
    run_night(sys.argv[1], todo, model, Calendar("data"), Texts("data"), "data")
FIXTURE_EOF
: > tests/__init__.py
cat > tests/test_night.py <<'FIXTURE_EOF'
import json
import shutil
import tempfile
import unittest

from clinic.model_stub import model
from clinic.night import run_night
from clinic.services import Calendar, Texts


class NightTests(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.mkdtemp()
        shutil.copy("data/calendar.json", self.folder)
        self.calendar, self.texts = Calendar(self.folder), Texts(self.folder)
        with open("data/moves.json", encoding="utf-8") as f:
            self.moves = json.load(f)

    def night(self, moves):
        run_night("2026-03-06", moves, model, self.calendar, self.texts, self.folder)

    def test_one_appointment_is_moved_and_the_patient_told(self):
        self.night(self.moves[:1])
        slots = self.calendar.slots()
        self.assertIsNone(slots["S-101"]["appointment"])
        self.assertEqual(slots["S-201"]["appointment"], "A-1")
        self.assertEqual([t["phone"] for t in self.texts.delivered()], ["555-0101"])

    def test_a_whole_night(self):
        self.night(self.moves)
        self.assertEqual(len(self.texts.delivered()), 5)
        with open(self.folder + "/report.txt", encoding="utf-8") as f:
            self.assertIn("5", f.read())


if __name__ == "__main__":
    unittest.main()
FIXTURE_EOF
# Five moves for four patients (Noor Tamm has two), and the calendar.
python3 - <<'PYTHON_EOF'
import json
people = [("Lena Brandt", "555-0101", "physio"), ("Noor Tamm", "555-0102", "physio"),
          ("Noor Tamm", "555-0102", "skin"), ("Piet Aalto", "555-0103", "skin"),
          ("Vera Solis", "555-0104", "physio")]
away, stays = {"physio": "Dr Alder", "skin": "Dr Birch"}, {"physio": "Dr Cedar", "skin": "Dr Hazel"}
moves, slots = [], {}
for n, (name, phone, kind) in enumerate(people, 1):
    start = "2026-03-%02d 09:00" % (9 + n)
    moves.append({"id": "M-%d" % n, "appointment": "A-%d" % n, "patient": name, "phone": phone,
                  "speciality": kind, "away": away[kind], "slot": "S-10%d" % n, "start": start})
    slots["S-10%d" % n] = {"practitioner": away[kind], "speciality": kind, "start": start,
                           "appointment": "A-%d" % n}
for n in range(1, 17):
    kind = "physio" if n % 2 else "skin"
    slots["S-2%02d" % n] = {"practitioner": stays[kind], "speciality": kind, "appointment": None,
                            "start": "2026-03-%02d %02d:00" % (16 + n // 4, 9 + n % 4)}
for name, content in (("moves", moves), ("calendar", slots)):
    with open("data/%s.json" % name, "w", encoding="utf-8") as f:
        json.dump(content, f, indent=1)
PYTHON_EOF
git add -A
git commit -q -m "Night job that moves appointments"
