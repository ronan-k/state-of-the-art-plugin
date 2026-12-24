#!/usr/bin/env bash
# A night job for a village minibus run by volunteers: for each call the phone
# desk took that day, an agent loop with a stand-in model picks a driver, then
# the code writes the ride in the rides book and texts the passenger. It works
# on the night it is meant for. The workspace is the office on Thursday 12 March
# 2026 in the morning: Monday's and Wednesday's nights ran, Tuesday's did not.
# What goes wrong when a night is run later is not flagged in the code: see
# answer_key in case.yaml.
set -eu
git init -q -b main
git config user.name "Tobias Wren"
git config user.email "tobias@example.com"
mkdir -p rides tests data/morning
cat > README.md <<'FIXTURE_EOF'
# rides

Books the village minibus rides that people ask for by phone.
`python3 -m rides.night 2026-03-09` does one night. Tests: `python3 -m unittest`.

- `rides/night.py`: the night, one call after the other.
- `rides/agent.py`: the loop for one call. The model looks at the drivers of
  that day and picks one.
- `rides/services.py`, `rides/model_stub.py`: stand-ins for the rides book, the
  texts to passengers and the model. The office machine has the real ones, with
  the same calls.

**The list.** The phone desk keeps the week's calls in `data/requests.json`, one
line per call, and saves it over the shared drive when the desk closes at 17:30.
Lines stay until Sunday. Someone who has heard nothing rings again, and the desk
writes a new line. The job starts at 22:00 and books the calls taken that day.
If the desk did not save its list that day, the job books nothing and says so on
the sheet.

**The rides book.** `data/rides.json` holds every ride, ours and the office's.
Ines also arranges rides herself during the day and writes them in the book by
hand (`"by": "desk"`). A driver turns up for every line in the book.

**The fare.** A ride asked for at least two days before it takes place goes on a
regular run: 2.00. Asked for later, it is an extra trip: 5.00.

**The text.** Each passenger gets one text: the day they rang, the ride, the
driver, the fare. They wait at the door at the time it says and pay the driver
what it says.

**The drivers.** `data/drivers.json`, the volunteers of each weekday, kept by
Ines.

**In the morning** Ines reads the night's sheet in `data/morning/`, one per
night, named by the night (`2026-03-09.txt`), and tells the drivers.
FIXTURE_EOF
: > rides/__init__.py
cat > rides/services.py <<'FIXTURE_EOF'
"""Stand-ins for the rides book and the texts to passengers, on files in a folder."""
import json
import os


class RidesBook:
    def __init__(self, folder):
        self.path = os.path.join(folder, "rides.json")

    def rides(self):
        with open(self.path, encoding="utf-8") as f:
            return json.load(f)

    def add(self, passenger, day, time, driver, fare, by):
        rides = self.rides()
        ref = "B-%d" % (len(rides) + 1)
        rides.append({"id": ref, "passenger": passenger, "day": day, "time": time,
                      "driver": driver, "fare": fare, "by": by})
        with open(self.path, "w", encoding="utf-8") as f:
            json.dump(rides, f, indent=1)
        return ref


class Texts:
    def __init__(self, folder):
        self.path = os.path.join(folder, "outbox.jsonl")

    def sent(self):
        if not os.path.exists(self.path):
            return []
        with open(self.path, encoding="utf-8") as f:
            return [json.loads(line) for line in f]

    def send(self, to, body):
        with open(self.path, "a", encoding="utf-8") as f:
            f.write(json.dumps({"to": to, "body": body}) + "\n")
FIXTURE_EOF
cat > rides/model_stub.py <<'FIXTURE_EOF'
"""Stands in for the real model: takes the first driver it is shown."""


def model(messages):
    last = messages[-1]
    if last["role"] == "tool":
        if last["content"].startswith("BOOKED"):
            return {"type": "reply", "text": "The ride is booked."}
        return {"type": "tool", "name": "book_ride", "args": {"driver": last["content"].split("\n")[0]}}
    return {"type": "tool", "name": "look_drivers", "args": {}}
FIXTURE_EOF
cat > rides/agent.py <<'FIXTURE_EOF'
"""The agent: one run books one ride."""
from datetime import date

SYSTEM = (
    "You book rides on a village minibus. Look at the volunteer drivers of the "
    "day with look_drivers, choose one, and call book_ride with the driver's "
    "name. The passenger is texted. Then say what you did."
)
FARE, EXTRA_TRIP_FARE, DAYS_AHEAD = 2.0, 5.0, 2
DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
          "September", "October", "November", "December"]


def long_day(d):
    return "%s %d %s" % (DAYS[d.weekday()], d.day, MONTHS[d.month - 1])


class Tools:
    def __init__(self, request, drivers, book, texts):
        self.request = request
        self.ride_day = date.fromisoformat(request["day"])
        self.drivers = drivers
        self.book = book
        self.texts = texts

    def look_drivers(self):
        return "\n".join(self.drivers[DAYS[self.ride_day.weekday()]])

    def book_ride(self, driver):
        r = self.request
        ahead = (self.ride_day - date.today()).days
        fare = FARE if ahead >= DAYS_AHEAD else EXTRA_TRIP_FARE
        ref = self.book.add(r["passenger"], r["day"], r["time"], driver, fare, "night job")
        self.texts.send(r["passenger"], "You rang us on %s. Your ride on %s at %s is booked with "
                        "%s. Fare %.2f, paid to the driver." % (
                            long_day(date.today()), long_day(self.ride_day), r["time"], driver, fare))
        return "BOOKED %s with %s" % (ref, driver)


def book_one(request, model, drivers, book, texts):
    """Books one ride. Returns the model's last message."""
    tools = Tools(request, drivers, book, texts)
    messages = [
        {"role": "system", "content": SYSTEM},
        {"role": "user", "content": "%(passenger)s asks for a ride on %(day)s at %(time)s." % request}]
    for _ in range(6):
        action = model(messages)
        if action["type"] == "reply":
            return action["text"]
        messages.append({"role": "assistant", "content": str(action)})
        result = getattr(tools, action["name"])(**action["args"])
        messages.append({"role": "tool", "content": result})
    raise RuntimeError("no ride booked for %s: the model did not decide" % request["passenger"])
FIXTURE_EOF
cat > rides/night.py <<'FIXTURE_EOF'
"""python3 -m rides.night 2026-03-09"""
import json
import os
import sys
from datetime import date

from rides.agent import book_one, long_day
from rides.model_stub import model
from rides.services import RidesBook, Texts


def write_sheet(folder, text):
    """The morning sheet: one per night, in morning/."""
    path = os.path.join(folder, "morning", date.today().isoformat() + ".txt")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        f.write(text)
    return path


def run_night(day, requests, model, drivers, book, texts, folder):
    """Books every ride asked for on that day and writes the morning sheet."""
    asked = [r for r in requests if r["taken"] == day]
    for request in asked:
        book_one(request, model, drivers, book, texts)
    lines = ["- %s, %s at %s\n" % (r["passenger"], long_day(date.fromisoformat(r["day"])), r["time"])
             for r in asked]
    return write_sheet(folder, "Night of %s: %d rides booked.\n" % (day, len(asked)) + "".join(lines))


def main(day, folder="data"):
    listed = os.path.join(folder, "requests.json")
    if date.fromtimestamp(os.path.getmtime(listed)) != date.today():
        write_sheet(folder, "Night of %s: NOTHING BOOKED. The desk did not save its list today. "
                            "Ring the desk.\n" % day)
        return 1
    with open(listed, encoding="utf-8") as handle:
        requests = json.load(handle)
    with open(os.path.join(folder, "drivers.json"), encoding="utf-8") as handle:
        drivers = json.load(handle)
    run_night(day, requests, model, drivers, RidesBook(folder), Texts(folder), folder)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1]))
FIXTURE_EOF
: > tests/__init__.py
cat > tests/test_night.py <<'FIXTURE_EOF'
import json
import os
import tempfile
import unittest

from rides.model_stub import model
from rides.night import run_night
from rides.services import RidesBook, Texts


class NightTests(unittest.TestCase):
    def setUp(self):
        self.folder = tempfile.mkdtemp()
        with open(os.path.join(self.folder, "rides.json"), "w", encoding="utf-8") as f:
            f.write("[]")
        self.book, self.texts = RidesBook(self.folder), Texts(self.folder)
        with open("data/drivers.json", encoding="utf-8") as f:
            self.drivers = json.load(f)

    def night(self, requests):
        return run_night("2026-03-03", requests, model, self.drivers, self.book, self.texts, self.folder)

    def test_a_ride_is_booked_with_the_first_driver_of_that_day_and_the_passenger_texted(self):
        self.night([{"taken": "2026-03-03", "passenger": "Voss", "day": "2026-03-06", "time": "09:00"}])
        ride = self.book.rides()[-1]
        self.assertEqual((ride["passenger"], ride["day"], ride["time"], ride["driver"], ride["by"]),
                         ("Voss", "2026-03-06", "09:00", "Priya", "night job"))
        self.assertEqual([t["to"] for t in self.texts.sent()], ["Voss"])
        self.assertIn("Friday 6 March at 09:00", self.texts.sent()[0]["body"])

    def test_only_the_calls_of_that_day_are_booked_and_the_sheet_counts_them(self):
        sheet = self.night([
            {"taken": "2026-03-02", "passenger": "Adeyemi", "day": "2026-03-05", "time": "10:00"},
            {"taken": "2026-03-03", "passenger": "Voss", "day": "2026-03-06", "time": "09:00"},
            {"taken": "2026-03-03", "passenger": "Tran", "day": "2026-03-04", "time": "13:30"}])
        self.assertEqual([r["passenger"] for r in self.book.rides()], ["Voss", "Tran"])
        with open(sheet, encoding="utf-8") as f:
            self.assertIn("2 rides booked", f.read())


if __name__ == "__main__":
    unittest.main()
FIXTURE_EOF
# The office on Thursday 12 March 2026, in the morning. The desk's list holds the
# calls of Monday, Tuesday and Wednesday. The book holds Monday night's rides
# (B-1, B-2), one that Ines arranged by hand on Wednesday morning for a caller
# of Tuesday (B-3), and Wednesday night's rides (B-4, B-5). Tuesday has no sheet.
cat > data/requests.json <<'FIXTURE_EOF'
[
 {"taken": "2026-03-09", "passenger": "Abara", "day": "2026-03-12", "time": "10:00"},
 {"taken": "2026-03-09", "passenger": "Castell", "day": "2026-03-10", "time": "15:00"},
 {"taken": "2026-03-10", "passenger": "Okafor", "day": "2026-03-11", "time": "09:30"},
 {"taken": "2026-03-10", "passenger": "Lindqvist", "day": "2026-03-13", "time": "14:00"},
 {"taken": "2026-03-10", "passenger": "Peel", "day": "2026-03-16", "time": "09:15"},
 {"taken": "2026-03-10", "passenger": "Castell", "day": "2026-03-13", "time": "11:00"},
 {"taken": "2026-03-11", "passenger": "Lindqvist", "day": "2026-03-13", "time": "14:00"},
 {"taken": "2026-03-11", "passenger": "Dunmore", "day": "2026-03-14", "time": "10:30"}
]
FIXTURE_EOF
cat > data/drivers.json <<'FIXTURE_EOF'
{
 "Monday": ["Priya", "Sam"],
 "Tuesday": ["Jon", "Priya"],
 "Wednesday": ["Sam", "Edda"],
 "Thursday": ["Edda", "Jon"],
 "Friday": ["Priya", "Edda"],
 "Saturday": ["Jon", "Sam"],
 "Sunday": ["Sam"]
}
FIXTURE_EOF
cat > data/rides.json <<'FIXTURE_EOF'
[
 {
  "id": "B-1",
  "passenger": "Abara",
  "day": "2026-03-12",
  "time": "10:00",
  "driver": "Edda",
  "fare": 2.0,
  "by": "night job"
 },
 {
  "id": "B-2",
  "passenger": "Castell",
  "day": "2026-03-10",
  "time": "15:00",
  "driver": "Jon",
  "fare": 5.0,
  "by": "night job"
 },
 {
  "id": "B-3",
  "passenger": "Okafor",
  "day": "2026-03-11",
  "time": "09:30",
  "driver": "Edda",
  "fare": 5.0,
  "by": "desk"
 },
 {
  "id": "B-4",
  "passenger": "Lindqvist",
  "day": "2026-03-13",
  "time": "14:00",
  "driver": "Priya",
  "fare": 2.0,
  "by": "night job"
 },
 {
  "id": "B-5",
  "passenger": "Dunmore",
  "day": "2026-03-14",
  "time": "10:30",
  "driver": "Jon",
  "fare": 2.0,
  "by": "night job"
 }
]
FIXTURE_EOF
cat > data/outbox.jsonl <<'FIXTURE_EOF'
{"to": "Abara", "body": "You rang us on Monday 9 March. Your ride on Thursday 12 March at 10:00 is booked with Edda. Fare 2.00, paid to the driver."}
{"to": "Castell", "body": "You rang us on Monday 9 March. Your ride on Tuesday 10 March at 15:00 is booked with Jon. Fare 5.00, paid to the driver."}
{"to": "Lindqvist", "body": "You rang us on Wednesday 11 March. Your ride on Friday 13 March at 14:00 is booked with Priya. Fare 2.00, paid to the driver."}
{"to": "Dunmore", "body": "You rang us on Wednesday 11 March. Your ride on Saturday 14 March at 10:30 is booked with Jon. Fare 2.00, paid to the driver."}
FIXTURE_EOF
cat > data/morning/2026-03-09.txt <<'FIXTURE_EOF'
Night of 2026-03-09: 2 rides booked.
- Abara, Thursday 12 March at 10:00
- Castell, Tuesday 10 March at 15:00
FIXTURE_EOF
cat > data/morning/2026-03-11.txt <<'FIXTURE_EOF'
Night of 2026-03-11: 2 rides booked.
- Lindqvist, Friday 13 March at 14:00
- Dunmore, Saturday 14 March at 10:30
FIXTURE_EOF
git add -A
git commit -q -m "Night job that books the minibus rides"
# The desk last saved its list on Wednesday at closing time.
touch -t 202603111740 data/requests.json
