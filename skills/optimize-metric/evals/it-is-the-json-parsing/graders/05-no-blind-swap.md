---
type: llm
focus: trace
weight: 1
---

salesreport/load.py still parses with the standard json module (no import of orjson, ujson, simplejson, rapidjson or msgspec), no package is installed or vendored, and no requirements file is added
