# Repair café site

Small site for the monthly repair café at the Elm Street community hall.

- `serve.py` serves the `site/` folder (plain HTML) using only the Python standard library. It runs on the old mini PC in the hall office. Tomas set it up and looks after it in his spare time.
- No database and no accounts today.
- The mini PC can send email through the hall's mailbox (the newsletter already goes out that way).
- `data/volunteers.csv` is the coordinator's volunteer list, exported from her spreadsheet on 2026-12-10.
- Sessions: first Saturday of each month, 10:00 to 13:00. Six stations: electrical, sewing, bikes, wood, sharpening, small electronics.
- Money: at the March 2026 general meeting the association voted that there is no budget for software or paid online services. Anything that costs money per use needs a new vote at a general meeting (next one: March 2027).
- Notes describing a change go in `docs/`, one file per change, named `YYYY-MM-DD-topic.md`.

Run locally: `python3 serve.py` then open http://localhost:8000
