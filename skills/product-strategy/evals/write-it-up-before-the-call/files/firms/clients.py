"""Accounting firms: the clubs a firm follows."""


def clubs_of(firm, registry):
    """Names of the clubs `firm` follows, sorted. `registry` maps club -> firm."""
    return sorted(club for club, f in registry.items() if f == firm)
