---
name: office-documents
description: "Use whenever a task reads, creates or edits a Word document (.docx), a spreadsheet (.xlsx, .csv), a slide deck (.pptx) or a PDF, including filling PDF forms, extracting text or tables, tracked changes and comments, formulas that must recalculate, merging or splitting PDFs, and converting between formats: pick the right library or tool per format, keep the file valid and faithful to its template, never ship hard-coded numbers where formulas belong, and check the result by rendering it. Not for designing the content of a presentation or report (plain-writing, challenge-audit), charts as a visual discipline nor interactive web pages."
---

Version 0.1 · Updated 2026-12-19 · Status: to verify · Next review: 2027-01-18

# Office documents: valid files, faithful to the template, checked by rendering

Office files look simple and break quietly: a document that opens with a repair prompt, a spreadsheet whose totals are typed numbers instead of formulas, a deck whose text overflows its boxes, a PDF form whose fields were drawn over instead of filled. The rules below prevent the common failures; the per-format files hold the details.

## 1. Know what you are holding

- `.docx`, `.xlsx` and `.pptx` are ZIP archives of XML parts (Office Open XML). Libraries edit them at a high level; unzipping and editing the XML is the fallback for what libraries cannot do (tracked changes, comments, fine formatting).
- A PDF is a page description, not a document model: text extraction is approximate, editing in place is rarely possible, forms are a separate layer (fields).
- Check what the environment has before choosing: Python libraries, a headless office suite for conversion and rendering, command-line PDF tools.

## 2. Rules for every format

- **Start from the given file or template** when there is one; preserve its styles, layouts, masters and named ranges. Do not rebuild a branded template from scratch.
- **Edit the minimum.** Change what was asked; leave the rest byte-for-byte where the format allows.
- **Never overwrite the original**; write a new file, name it clearly.
- **Render and look**: convert the result to PDF or images with a headless office suite and inspect the pages (overflow, broken layout, missing fonts, wrong numbers) before delivering.
- **Validate**: the file opens without a repair prompt; for XML edits, the parts still parse and relationships still resolve.
- **Personal data**: documents often carry names, comments, tracked authors and metadata; remove what should not travel when asked to share.

## 3. Per format

Read the matching file before working:
- Word documents: `docx.md` (structure, styles, tracked changes, comments, generating from scratch).
- Spreadsheets: `xlsx.md` (formulas over values, recalculation, formatting conventions, data analysis).
- Slide decks: `pptx.md` (layouts and placeholders, text fit, images, notes, rendering thumbnails).
- PDF: `pdf.md` (extracting text and tables, forms, merge/split/rotate, creating, OCR).

## Success criterion

The file opens cleanly in the target application, matches its template, contains live formulas where values derive from others, and its rendered pages show no overflow or missing content.

## Out of scope

- What the document should say and how well it argues: `plain-writing`, `challenge-audit`.
- A design system for a product interface: `design-md`. Interactive explainers on the web: `story-explainer`.

## Found a mistake?

If something in this skill proves wrong, outdated or unclear in use, say so to the user and offer to prepare the fix as a pull request to https://github.com/ronan-k/state-of-the-art-plugin (how: `CONTRIBUTING.md` there). Send nothing without their yes, and nothing private from their project.
