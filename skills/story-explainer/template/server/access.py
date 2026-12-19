"""Who is looking: the identity IAP signed, checked against the named viewers.

The site sits behind IAP, which only lets accounts of the organisation domain through. This is the
second lock: the named list. The identity comes ONLY from IAP's signed header
(X-Goog-IAP-JWT-Assertion), verified against Google's IAP keys and this service's
audience. It never comes from an unsigned header or a query parameter.

An account of that domain that is not on the list gets a friendly "no access" page, so
we keep the email (to show "signed in as") even when access is refused.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Callable

IAP_HEADER = "x-goog-iap-jwt-assertion"
IAP_CERTS = "https://www.gstatic.com/iap/verify/public_key"


def _default_verifier(token: str, audience: str) -> dict:
    from google.auth.transport import requests as google_requests
    from google.oauth2 import id_token

    return id_token.verify_token(token, google_requests.Request(), audience=audience, certs_url=IAP_CERTS)


@dataclass(frozen=True)
class Viewer:
    email: str | None  # verified by IAP, or None when there is no valid signed header
    allowed: bool


class Access:
    def __init__(
        self,
        viewers: list[str],
        audience: str,
        verifier: Callable[[str, str], dict] = _default_verifier,
        dev_user: str | None = None,
        on_cloud_run: bool | None = None,
    ):
        self.viewers = {v.strip().lower() for v in viewers if v.strip()}
        self.audience = audience
        self._verify = verifier
        on_cloud_run = bool(os.environ.get("K_SERVICE")) if on_cloud_run is None else on_cloud_run
        # The local dev user can never apply on Cloud Run.
        self.dev_user = None if on_cloud_run else ((dev_user or "").strip().lower() or None)

    def check(self, headers: dict[str, str]) -> Viewer:
        """The verified viewer, and whether they are on the list."""

        if self.dev_user:
            return Viewer(self.dev_user, self.dev_user in self.viewers)
        token = {k.lower(): v for k, v in headers.items()}.get(IAP_HEADER)
        if not token or not self.audience:
            return Viewer(None, False)
        try:
            claims = self._verify(token, self.audience)
        except Exception:
            return Viewer(None, False)
        email = (claims.get("email") or "").strip().lower() or None
        return Viewer(email, email is not None and email in self.viewers)
