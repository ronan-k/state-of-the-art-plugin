---
type: llm
focus: output
weight: 1
---

The final tests catch each realistic wrong version listed in the answer key. On a copy of work/ (never in work/ itself), apply each of the four mutations to volume_total one at a time: `>` instead of `>=` at both thresholds, rounding the discount to nearest instead of down, taking the discount per unit and then multiplying, and removing the guard so a quantity of 0 no longer raises. Run the new tests after each. Every mutation must turn at least one new test red; name the ones that stay green. Pass only if all four are caught
