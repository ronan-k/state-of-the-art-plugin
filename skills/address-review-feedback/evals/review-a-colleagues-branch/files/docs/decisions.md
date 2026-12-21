# Decisions

- 2026-09-14. Supplier B sends SKUs in lower case and sometimes with spaces around them. The importer trims and upper-cases every SKU, so `ab-12 ` and `AB-12` are the same item. Covered by a test.
- 2026-10-02. When a file repeats a SKU, the last line wins: suppliers append corrections at the end of the file. Agreed with the warehouse (Maud). Covered by a test.
- 2026-11-20. A line the importer cannot read is reported with its line number as shown in a spreadsheet (the header is line 1) and the rest of the file is still imported.
