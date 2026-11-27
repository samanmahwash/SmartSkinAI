from tests.conftest import SENT, _auth, verify_email_for


def test_register_login_me(client):
    r = client.post("/api/auth/register", json={"name": "Hamza", "email": "Hamza@Example.com", "password": "Password123"})
    assert r.status_code == 201
    body = r.json()
    assert body["email"] == "hamza@example.com"  # normalised
    assert body["verificationRequired"] is True
    assert body["accessToken"] is None and body["user"] is None  # no session until the link is opened
    assert "passwordHash" not in str(body)

    dup = client.post("/api/auth/register", json={"name": "H", "email": "hamza@example.com", "password": "Password123"})
    assert dup.status_code == 409

    bad = client.post("/api/auth/login", json={"email": "hamza@example.com", "password": "wrong-password"})
    assert bad.status_code == 401
    # Not verified yet: correct password is still refused
    blocked = client.post("/api/auth/login", json={"email": "hamza@example.com", "password": "Password123"})
    assert blocked.status_code == 403 and "verify" in blocked.json()["detail"].lower()
    assert verify_email_for(client, "hamza@example.com").status_code == 303
    ok = client.post("/api/auth/login", json={"email": "hamza@example.com", "password": "Password123"})
    assert ok.status_code == 200
    me = client.get("/api/auth/me", headers=_auth(ok.json()["accessToken"]))
    assert me.status_code == 200 and me.json()["name"] == "Hamza"


def test_cannot_register_as_admin(client):
    r = client.post("/api/auth/register", json={"name": "Evil", "email": "admin2@smartskin.ai", "password": "Password123"})
    assert r.status_code == 201
    verify_email_for(client, "admin2@smartskin.ai")
    login = client.post("/api/auth/login", json={"email": "admin2@smartskin.ai", "password": "Password123"})
    assert login.json()["user"]["role"] == "user"
    # And the seeded admin email cannot be re-registered.
    r = client.post("/api/auth/register", json={"name": "Evil", "email": "admin@smartskin.ai", "password": "Password123"})
    assert r.status_code == 409


def test_weak_password_and_unauthenticated(client):
    r = client.post("/api/auth/register", json={"name": "X", "email": "x@example.com", "password": "short"})
    assert r.status_code == 422
    assert client.get("/api/profile").status_code == 401
    assert client.get("/api/profile", headers=_auth("not-a-token")).status_code == 401


def test_onboarding_and_summary(client, user_token):
    token, _ = user_token
    h = _auth(token)
    r = client.post(
        "/api/profile/onboarding",
        headers=h,
        json={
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
    assert r.json()["onboardingCompleted"] is True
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
    # Role cannot be self-assigned through the profile endpoint (field is ignored).
    r = client.patch("/api/profile", headers=h, json={"role": "admin"})
    assert r.json()["role"] == "user"


def test_change_password(client, user_token):
    token, email = user_token
    h = _auth(token)
    assert client.post("/api/auth/change-password", headers=h, json={"currentPassword": "nope", "newPassword": "NewPassword1"}).status_code == 400
    assert client.post("/api/auth/change-password", headers=h, json={"currentPassword": "Password123", "newPassword": "NewPassword1"}).status_code == 204
    assert verify_email_for(client, email).status_code == 303
    assert client.post("/api/auth/login", json={"email": email, "password": "NewPassword1"}).status_code == 200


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


def test_admin_cannot_deactivate_self(client, admin_headers):
    me = client.get("/api/auth/me", headers=admin_headers).json()
    r = client.patch(f"/api/admin/users/{me['id']}/status", headers=admin_headers, json={"isActive": False})
    assert r.status_code == 400


def test_delete_account(client, user_token):
    token, email = user_token
    assert client.delete("/api/profile", headers=_auth(token)).status_code == 204
    assert client.post("/api/auth/login", json={"email": email, "password": "Password123"}).status_code == 401


def test_verification_flow(client):
    email = "verifyme@example.com"
    r = client.post("/api/auth/register", json={"name": "Vera <b>", "email": email, "password": "Password123"})
    assert r.status_code == 201 and r.json()["verificationRequired"] is True and r.json()["accessToken"] is None
    assert len(SENT) == 1 and SENT[0]["to"] == email
    assert "/api/auth/verify-email?token=" in SENT[0]["link"]

    page = verify_email_for(client, email)
    assert page.status_code == 303 and page.headers["location"].endswith("/login?verified=1")
    # Opening the link a second time is harmless
    assert verify_email_for(client, email).status_code == 303

    login = client.post("/api/auth/login", json={"email": email, "password": "Password123"})
    assert login.status_code == 200 and login.json()["user"]["emailVerified"] is True


def test_invalid_verification_links(client):
    assert client.get("/api/auth/verify-email", params={"token": "garbage"}).status_code == 400
    assert client.get("/api/auth/verify-email").status_code == 422


def test_verification_token_is_not_a_login_token(client):
    from urllib.parse import parse_qs, urlparse

    email = "tokenmix@example.com"
    client.post("/api/auth/register", json={"name": "T", "email": email, "password": "Password123"})
    vtoken = parse_qs(urlparse(SENT[-1]["link"]).query)["token"][0]
    assert client.get("/api/auth/me", headers=_auth(vtoken)).status_code == 401


def test_resend_verification(client):
    email = "resend@example.com"
    client.post("/api/auth/register", json={"name": "R", "email": email, "password": "Password123"})
    SENT.clear()
    r = client.post("/api/auth/resend-verification", json={"email": email})
    assert r.status_code == 202 and len(SENT) == 1

    # Unknown email: same answer, nothing sent
    SENT.clear()
    r2 = client.post("/api/auth/resend-verification", json={"email": "nobody@example.com"})
    assert r2.status_code == 202 and r2.json() == r.json() and SENT == []

    # Already verified: nothing sent
    client.post("/api/auth/resend-verification", json={"email": email})
    link_mail = SENT[-1]
    SENT.clear()
    from urllib.parse import urlparse

    u = urlparse(link_mail["link"])
    assert client.get(f"{u.path}?{u.query}", follow_redirects=False).status_code == 303
    client.post("/api/auth/resend-verification", json={"email": email})
    assert SENT == []


def test_login_sends_new_link_when_unverified(client, monkeypatch):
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

    # Cooldown: a second attempt right away does not send another email
    monkeypatch.setattr("app.routers.auth.RESEND_COOLDOWN_SECONDS", 60)
    client.post("/api/auth/login", json={"email": email, "password": "Password123"})  # sends, starts cooldown
    SENT.clear()
    r = client.post("/api/auth/login", json={"email": email, "password": "Password123"})
    assert r.status_code == 403 and "moment ago" in r.json()["detail"] and SENT == []


def test_cannot_use_app_before_verifying(client):
    email = "noaccess@example.com"
    client.post("/api/auth/register", json={"name": "N", "email": email, "password": "Password123"})
    # Signing up gives no token, and signing in is refused until the link is opened.
    r = client.post("/api/auth/login", json={"email": email, "password": "Password123"})
    assert r.status_code == 403 and "accessToken" not in r.text
