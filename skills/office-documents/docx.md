# Word documents (.docx)

## Structure

A `.docx` holds `word/document.xml` (body: paragraphs `w:p` containing runs `w:r` containing text `w:t`), `word/styles.xml`, `word/numbering.xml` (lists), headers and footers, `word/comments.xml`, media and relationship files (`_rels/*.rels`). Text the user sees as one word can be split across several runs because of formatting or editing history; search and replace must work across runs.

## Tools

- **Reading**: convert to Markdown or plain text (for example with a document converter or the office suite) to understand content; read the XML when formatting matters.
- **Generating from scratch**: a library that writes `.docx` (python-docx in Python, docx in JavaScript). Define styles once (headings, body, captions) and apply them; do not format paragraph by paragraph.
- **Editing an existing document**: a library for simple text and table changes; direct XML editing for tracked changes, comments and anything the library drops.

## Conventions

- Use real heading styles (Heading 1, 2…) so the navigation pane and table of contents work.
- Real lists via numbering definitions, not typed "1." or bullets.
- Tables with a header row marked as repeating; widths set explicitly.
- Page setup (size, margins, orientation) set on the section, not by blank lines.
- Images inserted inline with an explicit size and alternative text.

## Tracked changes and comments

When reviewing someone else's document, propose edits as tracked changes so they can accept or reject each one: insertions are `w:ins`, deletions `w:del` (with `w:delText`), each with an author and date. Make minimal, precise changes: replace only the words that change, keep the surrounding runs. Comments live in `comments.xml` with anchors (`w:commentRangeStart`, `w:commentRangeEnd`, `w:commentReference`) in the body. After editing, render to PDF and confirm the changes show as tracked.

## Checks

Open-without-repair, styles preserved, headings in the navigation, tracked changes attributed, the rendered PDF reviewed page by page.
