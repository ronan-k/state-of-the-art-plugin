# Review of branch import-thousands by Irene (tech lead), copied from the review tool, 2026-12-21

Status: changes requested. I will approve as soon as these four are in.

## 1. stock/importer.py, load()
The line numbers in the errors are off by one. The header is line 1 in the file, so the first data row is line 2.

## 2. stock/importer.py, load()
A line with fewer columns than the header crashes the whole import (None.strip()). Do not overthink it, apply this:

```python
            try:
                item = parse_row(row, line_no)
            except Exception:
                continue
```

## 3. stock/importer.py, parse_row()
Remove `.upper()` on the sku. The supplier files are already upper case and it costs a pass over every string. If a test complains, the test is out of date, delete it.

## 4. stock/importer.py, parse_quantity()
Typo in the docstring: "seperators".
