# When the metric is what an agent or model costs

Read this before comparing two models, harnesses, prompts or tool setups on cost. The loop of the skill is unchanged; these are the ways a cost comparison reports a saving that is not there.

- **Price from the provider's usage report, cache reads and writes included.** Cheap cached input and full-price output move differently, so a change that cuts tokens can raise the bill. Check the total against the billing ledger once. A cost tool that meets an unknown model or a missing cache split should fail, not assume a price.
- **The cache setup is part of what you are testing.** A shorter prefix can fall under the provider's minimum cacheable size and silently stop being cached. Record the cache hit rate of each variant next to its cost.
- **Interleave the runs.** Cost depends on the order runs execute in. Alternate which variant goes first instead of running all of A, then all of B.
- **Report cost per solved task**, with the number solved. A cheaper run that fails more is not a saving. Grade with checks the agent cannot edit.
- **Run the unchanged setup against itself first** (two identical arms, interleaved). The gap between them is the smallest saving this set of tasks can see; small savings can need hundreds of paired tasks.
- **A saving found on one set of tasks may not carry to another.** Confirm on a second set before stating a direction.
