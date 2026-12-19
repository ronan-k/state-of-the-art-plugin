# PDF

## Reading

- **Text**: a PDF text extractor (pypdf or pdfplumber in Python, `pdftotext` on the command line). Layout-aware extraction keeps columns apart. Check reading order on multi-column pages.
- **Tables**: pdfplumber's table extraction or a dedicated table tool; verify a few rows by eye against the rendered page.
- **Scanned pages** have no text layer: render to images and run OCR (for example Tesseract); report that the text is OCR output and may contain errors.
- Long documents: confirm you read all pages, not only the first batch a tool returned.

## Forms

- First check whether the PDF has real form fields (AcroForm). If yes, fill the fields by name with a library and keep them editable unless asked to flatten. List the fields and their types (text, checkbox, radio, choice) before filling, and use the exact export values for checkboxes and radio buttons.
- If it has no fields, place text at the coordinates of the blank areas on an overlay and merge it onto the page; render the result and check alignment.
- Never enter real credentials, payment or identity numbers on someone's behalf without their explicit go.

## Manipulating

Merge, split, extract pages, rotate, reorder, add watermarks or page numbers with a PDF library (pypdf) or command-line tools (qpdf). Preserve bookmarks and metadata where it matters. Encrypt or remove passwords only for files the user owns.

## Creating

Generate from HTML with a print-to-PDF engine, from a document via the office suite, or programmatically (reportlab). For documents people will read, prefer generating from a source document (docx, HTML) over drawing pages by coordinates. Embed fonts; set title and language metadata; tag the structure when accessibility matters.

## Checks

Page count as expected, text selectable where it should be, form values visible in a standard viewer, nothing cut at page edges, file size reasonable (compress images if not).
