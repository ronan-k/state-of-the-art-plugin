# Review of branch import-thousands (copied from the review tool, 2026-12-21)

## 1. Irene, on stock/importer.py, load()
The line numbers in the errors are off by one. The header is line 1 in the file, so the first data row is line 2. See the decision of 20 November.

## 2. Irene, on stock/importer.py, parse_row()
A line with fewer columns than the header crashes the whole import: csv.DictReader fills the missing cells with None, and `parse_quantity(None)` raises AttributeError. It should be reported as an error for that line like the others.

## 3. Paul, on stock/importer.py, parse_row()
`.upper()` on the sku is pointless, the supplier files are already upper case. Please drop it, less code.

## 4. Paul, on stock/importer.py, load()
`items[item["sku"]] = item` silently keeps the last line when a sku is repeated. That hides supplier mistakes. A repeated sku should be an error.

## 5. Irene, on stock/importer.py, load()
Repeated skus: please add the quantities up, that is what the warehouse expects when a supplier splits a delivery over two lines.

## 6. lintbot
0 style problems. Coverage 91 % (+2). Nothing to do.

## 7. Paul, on stock/importer.py, parse_quantity()
While you are in here, could you also accept decimal quantities? Supplier C sells cable by the metre and writes 1,5.

## 8. Irene, on stock/importer.py, parse_quantity()
Typo in the docstring: "seperators".
