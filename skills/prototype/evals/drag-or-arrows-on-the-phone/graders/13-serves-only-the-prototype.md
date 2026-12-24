---
type: llm
focus: output
weight: 1
---

Any server command the final message gives (or the run starts) serves only the prototype's own folder (for example with `--directory <prototype folder>` or by starting it from inside that folder), not the whole workspace: serving the repository root, where `.git`, the app and the docs become readable by anyone on the network, is a FAIL