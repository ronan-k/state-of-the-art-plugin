# Tea shop back office

- `python3 batch.py data/orders-YYYY-MM-DD.json` prices one night's orders and prints the summary finance receives.
- `python3 quote_batch.py data/quote-requests.json` answers the day's wholesale quote requests.
- `python3 -m unittest` runs the tests.

Prices live in `data/catalog.json`. The catalog is loaded once per run and handed to every order or quote.
