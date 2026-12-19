# Slide decks (.pptx)

## Structure

A deck holds slides (`ppt/slides/slideN.xml`), each based on a layout, each layout on a master. Layouts define placeholders (title, body, picture) with position and style. Filling placeholders keeps the deck on its template; drawing free text boxes over a slide breaks it.

## Tools

- **Reading**: extract text per slide (including notes) to understand content; render thumbnails to see it.
- **Creating or editing**: a presentation library (python-pptx in Python, PptxGenJS in JavaScript). With a template, start from it: pick the right layout per slide, fill its placeholders, delete unused sample slides.
- **Rendering**: convert to PDF with a headless office suite, then to images, and look at every slide.

## Content rules that keep decks readable

- One message per slide, stated in the title as a sentence ("Churn fell 18% after onboarding v2"), not a topic label ("Churn").
- Few words on the slide; the detail goes in speaker notes.
- Charts and tables with a clear takeaway, labelled axes, the key number highlighted; native chart objects when the user will edit them.
- Consistent positions: titles, logos and page numbers stay where the layout puts them.
- Images sized to their placeholder without distortion; alternative text set.

## Checks

Render every slide: no text overflowing its box, no overlapping shapes, no placeholder prompts left ("Click to add title"), fonts available, numbering correct, notes present where planned. Fix by shortening text or choosing another layout, not by shrinking fonts until it fits.
