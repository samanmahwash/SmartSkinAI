from urllib.parse import parse_qs, urlparse

from app.crud import get_pending_by_email, get_user_by_email
from app.database import SessionLocal
from tests.conftest import RESET_SENT, SENT, _auth, verify_email_for


def db_rows(email):
    """What is really stored: (users row, pending_registrations row)."""
    with SessionLocal() as db:
        return get_user_by_email(db, email), get_pending_by_email(db, email)


def token_of(link):
    return parse_qs(urlparse(link).query)["token"][0]


# ---------------------------------------------------------------- registration & email verification

def test_register_waits_for_verification(client):
    r = client.post("/api/auth/register", json={"name": "Hamza", "email": "Hamza@Example.com", "password": "Password123"})
    assert r.status_code == 201
    body = r.json()
    assert body["email"] == "hamza@example.com"  # normalised
    assert body["verificationRequired"] is True
    assert body["accessToken"] is None and body["user"] is None  # no session until the link is opened
    assert "passwordHash" not in str(body)

    # The link was emailed right away, and NO account exists yet.
    assert len(SENT) == 1 and SENT[0]["to"] == "hamza@example.com" and SENT[0]["name"] == "Hamza"
    user, pending = db_rows("hamza@example.com")
    assert user is None and pending is not None
    assert pending["password_hash"] != "Password123"  # only a bcrypt hash is stored

    # Cannot sign in yet (correct password -> asked to verify; wrong password -> plain 401)
    blocked = client.post("/api/auth/login", json={"email": "hamza@example.com", "password": "Password123"})
    assert blocked.status_code == 403 and "verify" in blocked.json()["detail"].lower() and "accessToken" not in blocked.text
    assert client.post("/api/auth/login", json={"email": "hamza@example.com", "password": "wrong-password"}).status_code == 401
    assert db_rows("hamza@example.com")[0] is None

    # Opening the link creates the account, verified, and clears the pending row.
    page = verify_email_for(client, "hamza@example.com")
    assert page.status_code == 303 and page.headers["location"].endswith("/login?verified=1")
    user, pending = db_rows("hamza@example.com")
    assert user and user["email_verified"] is True and user["role"] == "user" and pending is None

    # A second click on the same link is harmless
    assert verify_email_for(client, "hamza@example.com").status_code == 303

    ok = client.post("/api/auth/login", json={"email": "hamza@example.com", "password": "Password123"})
    assert ok.status_code == 200 and ok.json()["user"]["emailVerified"] is True
    me = client.get("/api/auth/me", headers=_auth(ok.json()["accessToken"]))
    assert me.status_code == 200 and me.json()["name"] == "Hamza"

    # Registering the same address again is refused
    dup = client.post("/api/auth/register", json={"name": "H", "email": "hamza@example.com", "password": "Password123"})
    assert dup.status_code == 409


def test_register_fails_cleanly_when_email_cannot_be_sent(client, monkeypatch):
    monkeypatch.setattr("app.routers.auth.send_verification_email", lambda *a: False)
    r = client.post("/api/auth/register", json={"name": "Nomail", "email": "nomail@example.com", "password": "Password123"})
    assert r.status_code == 502 and "verification email" in r.json()["detail"]
    assert db_rows("nomail@example.com") == (None, None)  # nothing is left behind


def test_register_twice_quickly_is_rate_limited(client, monkeypatch):
    monkeypatch.setattr("app.routers.auth.RESEND_COOLDOWN_SECONDS", 60)
    body = {"name": "Fast", "email": "fast@example.com", "password": "Password123"}
    assert client.post("/api/auth/register", json=body).status_code == 201
    assert client.post("/api/auth/register", json=body).status_code == 429
    assert len(SENT) == 1


def test_registering_again_replaces_the_old_link(client):
    client.post("/api/auth/register", json={"name": "Bo", "email": "bo@example.com", "password": "FirstPass123"})
    first = SENT[-1]["link"]
    client.post("/api/auth/register", json={"name": "Bo Two", "email": "bo@example.com", "password": "SecondPass123"})
    second = SENT[-1]["link"]
    old = client.get(urlparse(first).path, params={"token": token_of(first)}, follow_redirects=False)
    assert old.status_code == 400
    new = client.get(urlparse(second).path, params={"token": token_of(second)}, follow_redirects=False)
    assert new.status_code == 303
    assert db_rows("bo@example.com")[0]["name"] == "Bo Two"
    assert client.post("/api/auth/login", json={"email": "bo@example.com", "password": "SecondPass123"}).status_code == 200


def test_login_sends_new_link_for_unverified_signup(client, monkeypatch):
    email = "loginlink@example.com"
    client.post("/api/auth/register", json={"name": "L", "email": email, "password": "Password123"})
    SENT.clear()
    r = client.post("/api/auth/login", json={"email": email, "password": "Password123"})
    assert r.status_code == 403 and email in r.json()["detail"]
    assert len(SENT) == 1 and SENT[0]["to"] == email  # a new link was emailed

    # Wrong password: no email is sent
    SENT.clear()
    assert client.post("/api/auth/login", json={"email": email, "password": "wrong-pass"}).status_code == 401
    assert SENT == []

    # Cooldown: asking again right away does not send another email
    import app.routers.auth as auth_router

    monkeypatch.setattr("app.routers.auth.RESEND_COOLDOWN_SECONDS", 60)
    auth_router._last_sent.clear()
    client.post("/api/auth/login", json={"email": email, "password": "Password123"})  # sends, starts cooldown
    SENT.clear()
    r = client.post("/api/auth/login", json={"email": email, "password": "Password123"})
    assert r.status_code == 403 and "moment ago" in r.json()["detail"] and SENT == []


def test_resend_verification(client):
    email = "resend@example.com"
    client.post("/api/auth/register", json={"name": "R", "email": email, "password": "Password123"})
    SENT.clear()
    r = client.post("/api/auth/resend-verification", json={"email": email})
    assert r.status_code == 202 and len(SENT) == 1
    link = SENT[-1]["link"]

    # Unknown email: same answer, nothing sent (cannot be used to find registered emails)
    SENT.clear()
    r2 = client.post("/api/auth/resend-verification", json={"email": "nobody@example.com"})
    assert r2.status_code == 202 and r2.json() == r.json() and SENT == []

    # Already verified: nothing sent
    assert client.get(urlparse(link).path, params={"token": token_of(link)}, follow_redirects=False).status_code == 303
    SENT.clear()
    client.post("/api/auth/resend-verification", json={"email": email})
    assert SENT == []


def test_invalid_verification_links(client):
    assert client.get("/api/auth/verify-email", params={"token": "garbage"}).status_code == 400
    assert client.get("/api/auth/verify-email").status_code == 422


def test_email_tokens_are_not_login_tokens(client):
    client.post("/api/auth/register", json={"name": "T", "email": "tokenmix@example.com", "password": "Password123"})
    assert client.get("/api/auth/me", headers=_auth(token_of(SENT[-1]["link"]))).status_code == 401


def test_verification_switched_off_signs_in_immediately(client, monkeypatch):
    from app.config import settings

    monkeypatch.setitem(settings, "require_email_verification", False)
    r = client.post("/api/auth/register", json={"name": "Easy", "email": "easy@example.com", "password": "Password123"})
    assert r.status_code == 201 and r.json()["verificationRequired"] is False
    token = r.json()["accessToken"]
    assert token and r.json()["user"]["email"] == "easy@example.com"
    assert client.get("/api/auth/me", headers=_auth(token)).status_code == 200
    assert db_rows("easy@example.com")[0] is not None


def test_cannot_register_as_admin(client):
    r = client.post("/api/auth/register", json={"name": "Evil", "email": "admin2@smartskin.ai", "password": "Password123"})
    assert r.status_code == 201
    verify_email_for(client, "admin2@smartskin.ai")
    login = client.post("/api/auth/login", json={"email": "admin2@smartskin.ai", "password": "Password123"})
    assert login.json()["user"]["role"] == "user"
    # And the seeded admin email cannot be re-registered.
    r = client.post("/api/auth/register", json={"name": "Evil", "email": "admin@smartskin.ai", "password": "Password123"})
    assert r.status_code == 409


def test_validation_and_unauthenticated(client):
    r = client.post("/api/auth/register", json={"name": "X", "email": "x@example.com", "password": "short"})
    assert r.status_code == 422
    # The frontend must send a sensitivity level the backend knows
    r = client.post("/api/auth/register", json={"name": "X", "email": "x@example.com", "password": "Password123", "sensitivityLevel": "Low"})
    assert r.status_code == 422
    # bcrypt only reads 72 bytes: longer passwords are refused instead of crashing
    r = client.post("/api/auth/register", json={"name": "X", "email": "x@example.com", "password": "é" * 40})
    assert r.status_code == 422
    assert client.get("/api/profile").status_code == 401
    assert client.get("/api/profile", headers=_auth("not-a-token")).status_code == 401


def test_passwords_are_not_trimmed(client):
    pw = " pass word1 "
    client.post("/api/auth/register", json={"name": "Space", "email": "space@example.com", "password": pw})
    verify_email_for(client, "space@example.com")
    assert client.post("/api/auth/login", json={"email": "space@example.com", "password": pw}).status_code == 200
    assert client.post("/api/auth/login", json={"email": "space@example.com", "password": pw.strip()}).status_code == 401


# ---------------------------------------------------------------- forgot / reset password

def test_forgot_and_reset_password(client, user_token):
    _, email = user_token
    r = client.post("/api/auth/forgot-password", json={"email": email})
    assert r.status_code == 202
    assert len(RESET_SENT) == 1 and RESET_SENT[0]["to"] == email
    assert "/reset-password?token=" in RESET_SENT[0]["link"]  # points at the website, not the API
    token = token_of(RESET_SENT[0]["link"])

    # Unknown email: identical answer, nothing sent
    RESET_SENT.clear()
    r2 = client.post("/api/auth/forgot-password", json={"email": "nobody@example.com"})
    assert r2.status_code == 202 and r2.json() == r.json() and RESET_SENT == []

    # Weak password / bad token are refused
    assert client.post("/api/auth/reset-password", json={"token": token, "newPassword": "short"}).status_code == 422
    assert client.post("/api/auth/reset-password", json={"token": "garbage", "newPassword": "BrandNew123"}).status_code == 400

    ok = client.post("/api/auth/reset-password", json={"token": token, "newPassword": "BrandNew123"})
    assert ok.status_code == 200
    assert client.post("/api/auth/login", json={"email": email, "password": "Password123"}).status_code == 401
    assert client.post("/api/auth/login", json={"email": email, "password": "BrandNew123"}).status_code == 200

    # The link works only once
    again = client.post("/api/auth/reset-password", json={"token": token, "newPassword": "Another123"})
    assert again.status_code == 400


def test_other_tokens_cannot_reset_a_password(client, user_token):
    token, _ = user_token  # a normal login token
    assert client.post("/api/auth/reset-password", json={"token": token, "newPassword": "BrandNew123"}).status_code == 400
    client.post("/api/auth/register", json={"name": "V", "email": "vtoken@example.com", "password": "Password123"})
    vtoken = token_of(SENT[-1]["link"])
    assert client.post("/api/auth/reset-password", json={"token": vtoken, "newPassword": "BrandNew123"}).status_code == 400


def test_deactivated_account_cannot_reset(client, user_token, admin_headers):
    _, email = user_token
    uid = client.get("/api/admin/users", headers=admin_headers, params={"q": email}).json()["items"][0]["id"]
    client.post("/api/auth/forgot-password", json={"email": email})
    token = token_of(RESET_SENT[-1]["link"])
    client.patch(f"/api/admin/users/{uid}/status", headers=admin_headers, json={"isActive": False})
    assert client.post("/api/auth/reset-password", json={"token": token, "newPassword": "BrandNew123"}).status_code == 400
    RESET_SENT.clear()
    client.post("/api/auth/forgot-password", json={"email": email})
    assert RESET_SENT == []


# ---------------------------------------------------------------- profile

def test_onboarding_and_summary(client, user_token):
    token, _ = user_token
    h = _auth(token)
    r = client.post(
        "/api/profile/onboarding",
        headers=h,
        json={
            "name": "Sara A.",
            "ageRange": "18-24",
            "skinType": "Oily",
            "sensitivityLevel": "Not sensitive",
            "concerns": ["Acne or pimples", "Blackheads", "acne or pimples"],  # duplicate removed
            "skincareGoals": ["Excess Oil Control", "Blemish & Acne Care"],
            "routineSteps": ["Gentle Cleanser", "Daily Moisturizer"],
            "sensitivities": ["Artificial Fragrance", "Coconut Oil"],
            "preferences": ["Non-comedogenic", "Vegan & Cruelty-free"],
        },
    )
    assert r.status_code == 200
    assert r.json()["onboardingCompleted"] is True and r.json()["name"] == "Sara A."
    assert r.json()["concerns"] == ["Acne or pimples", "Blackheads"]

    s = client.get("/api/profile/summary", headers=h).json()
    assert s["completionPercent"] == 100
    assert s["missingSections"] == []
    assert {"oil-prone", "acne-prone", "fragrance-averse", "minimal-routine"} <= set(s["tags"])
    rules = s["ingredientRules"]
    assert "fragrance" in rules["avoidKeywords"] and "cocos nucifera" in rules["avoidKeywords"]
    assert rules["comedogenicFlagAt"] == 3  # acne-prone / non-comedogenic is stricter than 4
    assert rules["lifestylePreferences"] == ["Vegan & Cruelty-free"]
    assert s["mlFeatures"]["skin_type"] == "Oily"
    assert s["mlFeatures"]["concern_acne_or_pimples"] == 1


def test_profile_is_really_saved_in_the_database(client, user_token):
    token, email = user_token
    client.patch("/api/profile", headers=_auth(token), json={"bio": "Saved!", "concerns": ["Redness"], "skinType": "Dry"})
    row, _ = db_rows(email)
    assert row["bio"] == "Saved!" and row["concerns"] == ["Redness"] and row["skin_type"] == "Dry"


def test_completion_matches_frontend_rules(client, user_token):
    token, _ = user_token
    s = client.get("/api/profile/summary", headers=_auth(token)).json()
    # name(10) + skinType 'Not sure'(10) + sensitivity 'Unsure'(10) = 30
    assert s["completionPercent"] == 30
    assert "Age range" in s["missingSections"]
    r = client.patch("/api/profile", headers=_auth(token), json={"concerns": ["No major concern"]})
    assert r.status_code == 200
    assert client.get("/api/profile/summary", headers=_auth(token)).json()["completionPercent"] == 45


def test_partial_update_and_validation(client, user_token):
    token, _ = user_token
    h = _auth(token)
    r = client.patch("/api/profile", headers=h, json={"bio": "Hi", "notificationsEnabled": False})
    assert r.status_code == 200 and r.json()["bio"] == "Hi" and r.json()["name"] == "Sara Ahmed"
    assert client.patch("/api/profile", headers=h, json={"skinType": "Scaly"}).status_code == 422
    # Role and email cannot be changed through the profile endpoint (the fields are ignored).
    r = client.patch("/api/profile", headers=h, json={"role": "admin", "email": "hacker@example.com"})
    assert r.json()["role"] == "user" and r.json()["email"] != "hacker@example.com"


def test_change_password(client, user_token):
    token, email = user_token
    h = _auth(token)
    assert client.post("/api/auth/change-password", headers=h, json={"currentPassword": "nope", "newPassword": "NewPassword1"}).status_code == 400
    assert client.post("/api/auth/change-password", headers=h, json={"currentPassword": "Password123", "newPassword": "NewPassword1"}).status_code == 204
    assert client.post("/api/auth/login", json={"email": email, "password": "NewPassword1"}).status_code == 200


# ---------------------------------------------------------------- admin

def test_admin_access_control(client, user_token, admin_headers):
    token, email = user_token
    assert client.get("/api/admin/users", headers=_auth(token)).status_code == 403
    assert client.get("/api/admin/users").status_code == 401

    users = client.get("/api/admin/users", headers=admin_headers, params={"q": email}).json()
    assert users["total"] == 1
    uid = users["items"][0]["id"]

    r = client.patch(f"/api/admin/users/{uid}/status", headers=admin_headers, json={"isActive": False})
    assert r.status_code == 200 and r.json()["isActive"] is False
    # Deactivated user: existing token stops working and login is refused.
    assert client.get("/api/auth/me", headers=_auth(token)).status_code == 401
    assert client.post("/api/auth/login", json={"email": email, "password": "Password123"}).status_code == 403

    stats = client.get("/api/admin/stats", headers=admin_headers).json()
    assert stats["totalUsers"] >= 2 and stats["activeUsers"] < stats["totalUsers"]


def test_unverified_signups_are_not_listed_as_users(client, admin_headers):
    client.post("/api/auth/register", json={"name": "Ghost", "email": "ghost@example.com", "password": "Password123"})
    assert client.get("/api/admin/users", headers=admin_headers, params={"q": "ghost@example.com"}).json()["total"] == 0
    verify_email_for(client, "ghost@example.com")
    assert client.get("/api/admin/users", headers=admin_headers, params={"q": "ghost@example.com"}).json()["total"] == 1


def test_admin_cannot_deactivate_self(client, admin_headers):
    me = client.get("/api/auth/me", headers=admin_headers).json()
    r = client.patch(f"/api/admin/users/{me['id']}/status", headers=admin_headers, json={"isActive": False})
    assert r.status_code == 400


def test_admin_can_delete_user_without_changing_other_admin_workflows(client, user_token, admin_headers):
    token, email = user_token
    users = client.get("/api/admin/users", headers=admin_headers, params={"q": email}).json()
    uid = users["items"][0]["id"]

    deleted = client.delete(f"/api/admin/users/{uid}", headers=admin_headers)
    assert deleted.status_code == 204
    assert client.get(f"/api/admin/users/{uid}", headers=admin_headers).status_code == 404
    assert client.post("/api/auth/login", json={"email": email, "password": "Password123"}).status_code == 401


def test_admin_cannot_delete_self_or_missing_user(client, admin_headers):
    me = client.get("/api/auth/me", headers=admin_headers).json()
    own_delete = client.delete(f"/api/admin/users/{me['id']}", headers=admin_headers)
    assert own_delete.status_code == 400

    missing = client.delete("/api/admin/users/not-a-real-user", headers=admin_headers)
    assert missing.status_code == 404


def test_delete_user_requires_admin(client, user_token):
    token, _ = user_token
    assert client.delete("/api/admin/users/some-user", headers=_auth(token)).status_code == 403
    assert client.delete("/api/admin/users/some-user").status_code == 401


def test_delete_account(client, user_token):
    token, email = user_token
    assert client.delete("/api/profile", headers=_auth(token)).status_code == 204
    assert client.post("/api/auth/login", json={"email": email, "password": "Password123"}).status_code == 401
    assert db_rows(email) == (None, None)
