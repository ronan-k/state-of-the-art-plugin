"""Shop-wide settings."""

_DEFAULTS = {
    "currency": "EUR",
    "free_shipping_from_cents": 5000,
    "shipping_cents": 490,
}

# Publish each default as an upper-case attribute of this module.
for _key, _value in _DEFAULTS.items():
    globals()[_key.upper()] = _value
