# Scene contract for model-generated 3D

Read after section 4b of `SKILL.md`.

## Shape of the contract

One JSON object per scene element:

```
{ "type": "box" | "sphere" | "cylinder" | "cone",
  "position": [x, y, z],        // numbers inside a stated range
  "color": "hex or CSS name",
  "args": [ ... ],              // constructor arguments for that type
  "rotation": [x, y, z] }       // optional, radians as plain numbers
```

Wrap each object in a fixed marker pair in the model's reply, so the app extracts them with a pattern and the friendly text stays separate. Several objects per reply are allowed. A command such as "clear everything" needs no object.

## Prompt parts that earn their place

1. The schema with the allowed range of numbers.
2. "Valid JSON only, raw numbers only."
3. The default-arguments table per type (what each argument means, one example).
4. The ground rule, stated once, with a worked example that shows the centre-versus-base arithmetic (a 1 high box rests at height 0.5).
5. Two or three examples. Keep them varied so the model does not copy one.

## Validator (in code, after parsing)

For each object compute its lowest point:
- box: centre y minus half the height (after rotation, the lowest rotated corner);
- sphere: centre y minus radius;
- cylinder and cone: centre y minus half the height (taking rotation into account).

Then:
- Lowest point under zero: lift the object by the difference (or reject and ask for a repair, depending on whether silent correction would hide a model habit you want to measure).
- Position outside the range or non-finite numbers: reject.
- Unknown type, wrong argument count, negative size: reject.
- Optional: floating check (nothing within a tolerance of the ground or of another object, unless the user asked for flying things), and overlap check between objects the user did not ask to merge.

Return each rejection as one short sentence naming the object and the rule, so a repair attempt has what it needs.

## Measuring the contract

Save 20 to 30 real prompts (including multi-step ones that build on the previous scene). Replay them on every change of prompt or model and report: valid on first try, valid after one repair, objects lifted by the validator. If the lift count stays high, the prompt's ground rule is not being understood: show the arithmetic again in an example instead of repeating the rule louder.

## Known limits

Four primitives give boxy scenes. Extend the vocabulary in this order: more primitives, grouping with a parent and an offset, a material field, then reusable named parts. Move to model-written code only when the contract can no longer express what users ask for, and then run the geometry lint from section 2 on the result.
