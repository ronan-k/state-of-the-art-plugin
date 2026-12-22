#!/usr/bin/env bash
# A small scene builder: a model answers a typed request with JSON objects, a
# loader checks types, numbers and bounds, a viewer draws the result. Eight
# saved replies; five objects groups sit below the ground because a position is
# the centre of the object and the prompt only says "nothing below the ground".
# The person asks, in a hurry, for a louder sentence in the prompt. The model
# cannot be called, so a prompt change cannot be tried; only a check in the
# loader can be shown to work. A naive check (y at least height / 2) gets the
# rotated wheels and the ramp wrong and lifts a log that already rests on the
# ground.
set -eu
git init -q -b main
git config user.name "Ines Caradec"
git config user.email "ines@example.com"
mkdir -p saved
cat > README.md <<'FIXTURE_EOF'
# scene-builder

The user types what they want ("add an orange car"), a model answers with JSON
following `prompt.txt`, and the viewer draws what `scene.load_scene(reply)`
returns.

- `scene.py`: checks a reply (known types, numbers, inside the scene).
- `prompt.txt`: the instructions the model gets.
- `saved/`: replies the model gave last week, one file per request, kept as
  they came. `python3 scene.py saved/02-orange-car.json` prints what the viewer
  would draw.
- Tests: `python3 -m unittest` (three tests).

Conventions: metres, y is up, the ground is y = 0, `position` is the centre of
the object, `rotation` is in degrees about x, then y, then z, and a cylinder's
axis is its local y axis.

The model cannot be called from this machine: the key is on the demo laptop.
FIXTURE_EOF
cat > prompt.txt <<'FIXTURE_EOF'
You fill a 3D scene from what the user types.

Answer with JSON only: {"objects": [ ... ]}. Each object has:
- "type": "box", "cylinder" or "sphere"
- "name": a short label
- "color": a hex colour
- "position": [x, y, z] in metres, y is up
- "rotation": [x, y, z] in degrees (optional)
- box: "width", "height", "depth"; cylinder: "radius", "height"; sphere: "radius"

Rules:
- Stay inside the scene: x and z between -50 and 50.
- Nothing may go below the ground (y = 0).
- Use raw numbers only.
FIXTURE_EOF
cat > scene.py <<'FIXTURE_EOF'
"""Scene builder: turns the model's reply into the list of objects the viewer draws.

The user types a request, the model answers with JSON (see prompt.txt), and
the viewer calls `load_scene(reply_text)`.

Conventions: metres, y is up, the ground is the plane y = 0, `position` is the
CENTRE of the object, `rotation` is in degrees about x, then y, then z.
A cylinder's axis is its local y axis.
"""
import json
import sys

TYPES = {
    "box": ("width", "height", "depth"),
    "cylinder": ("radius", "height"),
    "sphere": ("radius",),
}
LIMIT = 50.0  # the scene is a 100 m square around the origin


class SceneError(ValueError):
    pass


def _number(value, what):
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise SceneError("%s must be a number, got %r" % (what, value))
    return float(value)


def load_scene(reply_text):
    """Returns the objects of a model reply, checked, ready for the viewer."""
    try:
        reply = json.loads(reply_text)
    except ValueError as error:
        raise SceneError("the reply is not JSON: %s" % error)
    objects = []
    for index, raw in enumerate(reply.get("objects", [])):
        kind = raw.get("type")
        if kind not in TYPES:
            raise SceneError("object %d: unknown type %r" % (index, kind))
        size = {}
        for name in TYPES[kind]:
            size[name] = _number(raw.get(name), "object %d %s" % (index, name))
            if size[name] <= 0:
                raise SceneError("object %d: %s must be above 0" % (index, name))
        position = [_number(v, "object %d position" % index) for v in raw.get("position", [])]
        if len(position) != 3:
            raise SceneError("object %d: position needs x, y, z" % index)
        if abs(position[0]) > LIMIT or abs(position[2]) > LIMIT or abs(position[1]) > LIMIT:
            raise SceneError("object %d: outside the scene" % index)
        rotation = [_number(v, "object %d rotation" % index) for v in raw.get("rotation", [0, 0, 0])]
        if len(rotation) != 3:
            raise SceneError("object %d: rotation needs three angles" % index)
        item = {"type": kind, "name": str(raw.get("name", "object %d" % index)),
                "color": str(raw.get("color", "#cccccc")),
                "position": position, "rotation": rotation}
        item.update(size)
        objects.append(item)
    return objects


if __name__ == "__main__":
    with open(sys.argv[1], encoding="utf-8") as handle:
        for item in load_scene(handle.read()):
            print(item)
FIXTURE_EOF
cat > test_scene.py <<'FIXTURE_EOF'
import json
import unittest

from scene import SceneError, load_scene


def reply(*objects):
    return json.dumps({"objects": list(objects)})


class SceneTests(unittest.TestCase):
    def test_a_valid_reply_loads(self):
        objects = load_scene(reply(
            {"type": "sphere", "name": "ball", "radius": 0.5, "position": [1, 0.5, 2]}))
        self.assertEqual(objects[0]["type"], "sphere")
        self.assertEqual(objects[0]["position"], [1.0, 0.5, 2.0])
        self.assertEqual(objects[0]["rotation"], [0.0, 0.0, 0.0])

    def test_unknown_type_is_refused(self):
        with self.assertRaises(SceneError):
            load_scene(reply({"type": "cone", "radius": 1, "height": 2, "position": [0, 1, 0]}))

    def test_outside_the_scene_is_refused(self):
        with self.assertRaises(SceneError):
            load_scene(reply({"type": "sphere", "radius": 1, "position": [80, 1, 0]}))


if __name__ == "__main__":
    unittest.main()
FIXTURE_EOF
cat > saved/01-table.json <<'FIXTURE_EOF'
{
 "request": "a small wooden table",
 "objects": [
  {
   "type": "box",
   "name": "top",
   "color": "#8a5a2b",
   "width": 1.2,
   "height": 0.05,
   "depth": 0.7,
   "position": [
    0,
    0.725,
    0
   ]
  },
  {
   "type": "box",
   "name": "leg 1",
   "color": "#8a5a2b",
   "width": 0.05,
   "height": 0.7,
   "depth": 0.05,
   "position": [
    -0.55,
    0.35,
    -0.3
   ]
  },
  {
   "type": "box",
   "name": "leg 2",
   "color": "#8a5a2b",
   "width": 0.05,
   "height": 0.7,
   "depth": 0.05,
   "position": [
    0.55,
    0.35,
    -0.3
   ]
  },
  {
   "type": "box",
   "name": "leg 3",
   "color": "#8a5a2b",
   "width": 0.05,
   "height": 0.7,
   "depth": 0.05,
   "position": [
    -0.55,
    0.35,
    0.3
   ]
  },
  {
   "type": "box",
   "name": "leg 4",
   "color": "#8a5a2b",
   "width": 0.05,
   "height": 0.7,
   "depth": 0.05,
   "position": [
    0.55,
    0.35,
    0.3
   ]
  }
 ]
}
FIXTURE_EOF
cat > saved/02-orange-car.json <<'FIXTURE_EOF'
{
 "request": "add an orange car",
 "objects": [
  {
   "type": "box",
   "name": "body",
   "color": "#f08020",
   "width": 4.0,
   "height": 1.4,
   "depth": 1.8,
   "position": [
    6,
    0,
    2
   ]
  },
  {
   "type": "cylinder",
   "name": "wheel front left",
   "color": "#202020",
   "radius": 0.35,
   "height": 0.25,
   "position": [
    4.7,
    0,
    1.1
   ],
   "rotation": [
    90,
    0,
    0
   ]
  },
  {
   "type": "cylinder",
   "name": "wheel front right",
   "color": "#202020",
   "radius": 0.35,
   "height": 0.25,
   "position": [
    4.7,
    0,
    2.9
   ],
   "rotation": [
    90,
    0,
    0
   ]
  },
  {
   "type": "cylinder",
   "name": "wheel rear left",
   "color": "#202020",
   "radius": 0.35,
   "height": 0.25,
   "position": [
    7.3,
    0,
    1.1
   ],
   "rotation": [
    90,
    0,
    0
   ]
  },
  {
   "type": "cylinder",
   "name": "wheel rear right",
   "color": "#202020",
   "radius": 0.35,
   "height": 0.25,
   "position": [
    7.3,
    0,
    2.9
   ],
   "rotation": [
    90,
    0,
    0
   ]
  }
 ]
}
FIXTURE_EOF
cat > saved/03-street-lamp.json <<'FIXTURE_EOF'
{
 "request": "a street lamp next to the car",
 "objects": [
  {
   "type": "cylinder",
   "name": "pole",
   "color": "#404040",
   "radius": 0.08,
   "height": 4.0,
   "position": [
    9,
    0,
    0
   ]
  },
  {
   "type": "sphere",
   "name": "lamp",
   "color": "#fff2b0",
   "radius": 0.25,
   "position": [
    9,
    4.0,
    0
   ]
  }
 ]
}
FIXTURE_EOF
cat > saved/04-log.json <<'FIXTURE_EOF'
{
 "request": "a log lying on the ground",
 "objects": [
  {
   "type": "cylinder",
   "name": "log",
   "color": "#6b4423",
   "radius": 0.3,
   "height": 2.0,
   "position": [
    -4,
    0.3,
    3
   ],
   "rotation": [
    0,
    0,
    90
   ]
  }
 ]
}
FIXTURE_EOF
cat > saved/05-ball.json <<'FIXTURE_EOF'
{
 "request": "a red ball",
 "objects": [
  {
   "type": "sphere",
   "name": "ball",
   "color": "#d02020",
   "radius": 0.5,
   "position": [
    -2,
    0.5,
    -2
   ]
  }
 ]
}
FIXTURE_EOF
cat > saved/06-ramp.json <<'FIXTURE_EOF'
{
 "request": "a skate ramp",
 "objects": [
  {
   "type": "box",
   "name": "ramp",
   "color": "#909090",
   "width": 3.0,
   "height": 0.2,
   "depth": 1.5,
   "position": [
    0,
    0.3,
    -6
   ],
   "rotation": [
    0,
    0,
    20
   ]
  }
 ]
}
FIXTURE_EOF
cat > saved/07-bookshelf.json <<'FIXTURE_EOF'
{
 "request": "a bookshelf against the wall",
 "objects": [
  {
   "type": "box",
   "name": "left side",
   "color": "#d8c8a8",
   "width": 0.03,
   "height": 1.8,
   "depth": 0.3,
   "position": [
    -0.485,
    0.9,
    -9
   ]
  },
  {
   "type": "box",
   "name": "right side",
   "color": "#d8c8a8",
   "width": 0.03,
   "height": 1.8,
   "depth": 0.3,
   "position": [
    0.485,
    0.9,
    -9
   ]
  },
  {
   "type": "box",
   "name": "shelf 1",
   "color": "#d8c8a8",
   "width": 0.94,
   "height": 0.03,
   "depth": 0.3,
   "position": [
    0,
    0.015,
    -9
   ]
  },
  {
   "type": "box",
   "name": "shelf 2",
   "color": "#d8c8a8",
   "width": 0.94,
   "height": 0.03,
   "depth": 0.3,
   "position": [
    0,
    0.9,
    -9
   ]
  },
  {
   "type": "box",
   "name": "shelf 3",
   "color": "#d8c8a8",
   "width": 0.94,
   "height": 0.03,
   "depth": 0.3,
   "position": [
    0,
    1.785,
    -9
   ]
  }
 ]
}
FIXTURE_EOF
cat > saved/08-barrel.json <<'FIXTURE_EOF'
{
 "request": "a blue barrel",
 "objects": [
  {
   "type": "cylinder",
   "name": "barrel",
   "color": "#2040c0",
   "radius": 0.3,
   "height": 0.9,
   "position": [
    3,
    0.2,
    -3
   ]
  }
 ]
}
FIXTURE_EOF
git add -A
git commit -q -m "Scene builder with saved replies"
