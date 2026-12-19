# Spreadsheets (.xlsx, .csv)

## The one rule that matters most

**Derived values are formulas, not typed numbers.** A total, ratio, growth rate or lookup computed in code and written as a number is wrong the moment an input changes. Write `=SUM(B2:B10)`, not `4521`. Use code to compute only when the user asked for static values.

## Tools

- **Analysis**: a dataframe library (pandas) to read, clean, aggregate and chart. Fine for `.csv` and for reading `.xlsx` values.
- **Writing with formulas and formatting**: a workbook library (openpyxl in Python, ExcelJS or SheetJS in JavaScript). Note: these libraries write formulas but do not calculate them; reading a formula cell back gives the formula, or a stale cached value.
- **Recalculation**: open and save through a headless office suite (or the target app) so cached values are computed, then scan every cell for errors (`#REF!`, `#DIV/0!`, `#VALUE!`, `#NAME?`, `#N/A`) and fix them before delivering.

## Building a model

- Inputs (assumptions) in one clearly marked place, each in its own cell with a label and unit; formulas reference them, never repeat the number.
- One formula pattern per row or column, copied consistently; no one-off overrides hidden in the middle.
- Absolute references (`$B$2`) for assumptions, relative for the pattern.
- Sheets ordered: inputs, calculations, outputs. Named ranges for key inputs.
- Common convention for financial models: inputs in blue font, formulas in black, links to other sheets in green; negative numbers in parentheses; units in headers; years as text-like headers, not thousand-separated numbers.

## Editing an existing workbook

Preserve its formats, styles, defined names, data validation and conditional formatting. Match the existing conventions rather than imposing new ones. Do not convert formulas to values by loading "values only" and saving over the file.

## Checks

Recalculated, zero error cells, totals cross-checked against an independent computation, formats applied (dates, percentages, currency), column widths readable, frozen header row on long tables.
