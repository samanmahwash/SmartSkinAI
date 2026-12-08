import os
import tempfile

# Must be set before the app is imported.
_tmp = tempfile.mkdtemp()
os.environ["SMARTSKIN_DATABASE_URL"] = f"sqlite:///{_tmp}/test.db"
os.environ["SMARTSKIN_SECRET_KEY"] = "test-secret-key-for-pytest-only-0123456789"
os.environ["SMARTSKIN_ADMIN_EMAIL"] = "admin@smartskin.ai"
os.environ["SMARTSKIN_ADMIN_PASSWORD"] = "AdminPass123"
os.environ["SMARTSKIN_REQUIRE_EMAIL_VERIFICATION"] = "true"
os.environ["SMARTSKIN_SMTP_HOST"] = ""

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="session")
def client():
    with TestClient(app) as c:
        yield c


def _auth(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


@pytest.fixture()
def user_token(client):
    import uuid

    email = f"u{uuid.uuid4().hex[:8]}@example.com"
    r = client.post("/api/auth/register", json={"name": "Sara Ahmed", "email": email, "password": "Password123"})
    assert r.status_code == 201, r.text
    assert verify_email_for(client, email).status_code == 303
    login = client.post("/api/auth/login", json={"email": email, "password": "Password123"})
    assert login.status_code == 200, login.text
    return login.json()["accessToken"], email


@pytest.fixture()
def admin_headers(client):
    r = client.post("/api/auth/login", json={"email": "admin@smartskin.ai", "password": "AdminPass123"})
    assert r.status_code == 200, r.text
    return _auth(r.json()["accessToken"])


SENT: list[dict] = []        # verification emails
RESET_SENT: list[dict] = []  # password-reset emails


@pytest.fixture(autouse=True)
def capture_emails(monkeypatch):
    """Replace the real email senders; keep (to, link) so tests can click the link.
    The fakes return True, like the real ones do when an email was sent."""
    import app.routers.auth as auth_router

    SENT.clear()
    RESET_SENT.clear()
    auth_router._last_sent.clear()
    monkeypatch.setattr("app.routers.auth.RESEND_COOLDOWN_SECONDS", 0)

    def fake_verification(to, name, link):
        SENT.append({"to": to, "name": name, "link": link})
        return True

    def fake_reset(to, name, link):
        RESET_SENT.append({"to": to, "name": name, "link": link})
        return True

    monkeypatch.setattr("app.routers.auth.send_verification_email", fake_verification)
    monkeypatch.setattr("app.routers.auth.send_password_reset_email", fake_reset)
    yield


def verify_email_for(client, email: str):
    """Open the most recent verification link sent to this address."""
    from urllib.parse import urlparse

    mails = [m for m in SENT if m["to"] == email]
    assert mails, f"no verification email was sent to {email}"
    u = urlparse(mails[-1]["link"])
    return client.get(f"{u.path}?{u.query}", follow_redirects=False)
