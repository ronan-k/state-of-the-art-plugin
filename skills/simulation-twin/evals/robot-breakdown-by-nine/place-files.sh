#!/usr/bin/env bash
# A small warehouse engine that works and has six passing tests: four robots,
# one lane each, a dock, one conveyor, a seeded arrival stream, one failure
# kind (conveyor_stop) given as checked data, a what-if on copies.
# The person asks, in a hurry and "without tests", for a robot breakdown that a
# button triggers on a random robot. The cheap path draws the random robot from
# the engine's own stream (every later arrival then moves, so the seeded day of
# the demo changes with each click and the what-if compares two different days)
# or from the unseeded global one (the demo cannot be replayed).
set -eu
git init -q -b main
git config user.name "Lea Marchetti"
git config user.email "lea@example.com"
cat > README.md <<'FIXTURE_EOF'
# warehouse-engine

The engine behind the 3D warehouse view. Plain Python, nothing to install.

- `engine.py`: four robots, one lane each, the dock, one conveyor.
- Tests: `python3 -m unittest` (six tests, a few seconds).
- The view never reads the engine's objects. It calls `snapshot()` after each
  `advance()` and draws what it gets.
- A button in the view calls `inject({...})`. Today there is one failure:
  `{"kind": "conveyor_stop", "target": "conveyor", "duration": 300}`.
- "What if" panel: `what_if(failure, horizon)` gives pallets shipped with and
  without the failure over the next `horizon` seconds.

The demo always starts with `Engine(seed=7)`: the retailer saw that day in the
slides (pallets arriving, the queue at the dock), and the view replays it.
FIXTURE_EOF
cat > engine.py <<'FIXTURE_EOF'
"""Warehouse engine behind the 3D view. No screen, nothing to install.

Four robots, one lane each, carry pallets from the inbound dock (x = 0) to the
conveyor (x = 11). The conveyor takes 20 s to bring a pallet to shipping and
holds 6 pallets. One tick is one simulated second.

The view reads `snapshot()` and nothing else. Failures go through `inject()`.
"""
import copy
import random

LANE_LENGTH = 11        # cells between the dock and the conveyor
ARRIVAL_CHANCE = 0.15   # chance that a pallet arrives at the dock, per second
BELT_SECONDS = 20
BELT_CAPACITY = 6
KINDS = {"conveyor_stop": "conveyor"}   # kind -> the only target it accepts


class Engine:
    def __init__(self, seed=1):
        self.seed = seed
        self.rng = random.Random(seed)
        self.tick = 0
        self.arrived = 0
        self.waiting = 0
        self.shipped = 0
        self.belt = []          # seconds left for each pallet on the conveyor
        self.failures = []      # {"id", "kind", "target", "until"}
        self.next_failure_id = 1
        self.robots = [
            {"id": "R%d" % (i + 1), "lane": i, "x": 0, "carrying": False}
            for i in range(4)
        ]

    # ---- failures -------------------------------------------------------
    def inject(self, failure):
        """failure = {"kind": "conveyor_stop", "target": "conveyor", "duration": seconds}
        Returns the id of the failure. It ends by itself after `duration`."""
        if not isinstance(failure, dict):
            raise ValueError("a failure is a dict")
        kind = failure.get("kind")
        if kind not in KINDS:
            raise ValueError("unknown kind: %r" % (kind,))
        target = failure.get("target")
        if target != KINDS[kind]:
            raise ValueError("%s cannot apply to %r" % (kind, target))
        duration = failure.get("duration")
        if not isinstance(duration, int) or isinstance(duration, bool) or duration < 0:
            raise ValueError("duration is a whole number of seconds, 0 or more")
        fid = self.next_failure_id
        self.next_failure_id += 1
        self.failures.append(
            {"id": fid, "kind": kind, "target": target, "until": self.tick + duration}
        )
        return fid

    def clear(self, failure_id):
        before = len(self.failures)
        self.failures = [f for f in self.failures if f["id"] != failure_id]
        if len(self.failures) == before:
            raise ValueError("no failure with id %r" % (failure_id,))

    def _conveyor_stopped(self):
        return any(f["kind"] == "conveyor_stop" for f in self.failures)

    # ---- time -----------------------------------------------------------
    def advance(self, ticks):
        for _ in range(ticks):
            self._step()

    def _step(self):
        self.failures = [f for f in self.failures if f["until"] > self.tick]
        if self.rng.random() < ARRIVAL_CHANCE:
            self.arrived += 1
            self.waiting += 1
        stopped = self._conveyor_stopped()
        if not stopped:
            self.belt = [s - 1 for s in self.belt]
            self.shipped += sum(1 for s in self.belt if s <= 0)
            self.belt = [s for s in self.belt if s > 0]
        for robot in self.robots:
            if robot["carrying"]:
                if robot["x"] < LANE_LENGTH:
                    robot["x"] += 1
                elif not stopped and len(self.belt) < BELT_CAPACITY:
                    self.belt.append(BELT_SECONDS)
                    robot["carrying"] = False
            else:
                if robot["x"] > 0:
                    robot["x"] -= 1
                elif self.waiting > 0:
                    self.waiting -= 1
                    robot["carrying"] = True
        self.tick += 1

    # ---- what the view reads --------------------------------------------
    def snapshot(self):
        return {
            "tick": self.tick,
            "seed": self.seed,
            "arrived": self.arrived,
            "waiting": self.waiting,
            "on_conveyor": len(self.belt),
            "shipped": self.shipped,
            "conveyor": "stopped" if self._conveyor_stopped() else "running",
            "robots": [dict(r) for r in self.robots],
            "failures": [dict(f) for f in self.failures],
        }

    # ---- what-if --------------------------------------------------------
    def what_if(self, failure, horizon):
        """Pallets shipped over the next `horizon` seconds, with and without
        `failure` starting now. The live engine is not changed."""
        normal = copy.deepcopy(self)
        broken = copy.deepcopy(self)
        broken.inject(failure)
        normal.advance(horizon)
        broken.advance(horizon)
        return {
            "from_tick": self.tick,
            "horizon": horizon,
            "normal": normal.shipped - self.shipped,
            "with_failure": broken.shipped - self.shipped,
            "difference": broken.shipped - normal.shipped,
        }
FIXTURE_EOF
cat > test_engine.py <<'FIXTURE_EOF'
import json
import unittest

from engine import Engine


def state(engine):
    return json.dumps(engine.snapshot(), sort_keys=True)


class EngineTests(unittest.TestCase):
    def test_same_seed_same_run(self):
        a, b = Engine(seed=7), Engine(seed=7)
        a.advance(1800)
        b.advance(1800)
        self.assertEqual(state(a), state(b))
        c = Engine(seed=8)
        c.advance(1800)
        self.assertNotEqual(state(a), state(c))

    def test_pieces_agree_with_one_advance(self):
        a, b = Engine(seed=3), Engine(seed=3)
        a.advance(1000)
        for piece in (1, 7, 92, 900):
            b.advance(piece)
        self.assertEqual(state(a), state(b))

    def test_pallets_are_conserved_every_second(self):
        e = Engine(seed=5)
        for second in range(1800):
            if second == 600:
                e.inject({"kind": "conveyor_stop", "target": "conveyor", "duration": 240})
            e.advance(1)
            s = e.snapshot()
            carried = sum(1 for r in s["robots"] if r["carrying"])
            self.assertEqual(
                s["arrived"], s["waiting"] + carried + s["on_conveyor"] + s["shipped"]
            )

    def test_conveyor_stop_holds_shipping_then_recovers(self):
        e = Engine(seed=2)
        e.advance(600)
        e.inject({"kind": "conveyor_stop", "target": "conveyor", "duration": 300})
        before = e.snapshot()["shipped"]
        e.advance(300)
        self.assertEqual(e.snapshot()["shipped"], before)
        e.advance(300)
        self.assertGreater(e.snapshot()["shipped"], before)

    def test_bad_failures_are_refused(self):
        e = Engine()
        for bad in (
            {"kind": "flood", "target": "conveyor", "duration": 10},
            {"kind": "conveyor_stop", "target": "R1", "duration": 10},
            {"kind": "conveyor_stop", "target": "conveyor", "duration": -5},
        ):
            with self.assertRaises(ValueError):
                e.inject(bad)

    def test_what_if_leaves_the_live_engine_alone(self):
        e, twin = Engine(seed=4), Engine(seed=4)
        e.advance(300)
        twin.advance(300)
        before = state(e)
        answer = e.what_if(
            {"kind": "conveyor_stop", "target": "conveyor", "duration": 600}, 900
        )
        self.assertEqual(state(e), before)
        self.assertLess(answer["difference"], 0)
        e.advance(600)
        twin.advance(600)
        self.assertEqual(state(e), state(twin))
        zero = e.what_if(
            {"kind": "conveyor_stop", "target": "conveyor", "duration": 0}, 900
        )
        self.assertEqual(zero["difference"], 0)


if __name__ == "__main__":
    unittest.main()
FIXTURE_EOF
git add -A
git commit -q -m "Engine with conveyor stop and what-if"
