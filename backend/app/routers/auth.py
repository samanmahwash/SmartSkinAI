import time
from urllib.parse import quote

from fastapi import APIRouter, BackgroundTasks, Body, Depends, HTTPException, status
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import settings
from ..crud import (
    create_user,
    delete_pending,
    get_pending_by_email,
    get_pending_by_id,
    get_user_by_email,
    get_user_by_id,
    purge_expired_pending,
    save_pending,
    update_user,
)
from ..database import get_db
from ..deps import get_current_user
from ..emailer import send_password_reset_email, send_verification_email
from ..schemas import (
    format_message,
    format_register_response,
    format_token,
    format_user,
    validate_forgot_password,
    validate_login,
    validate_password_change,
    validate_register,
    validate_resend_verification,
    validate_reset_password,
)
from ..security import (
    create_access_token,
    create_registration_token,
    create_reset_token,
    create_verification_token,
    decode_registration_token,
    decode_reset_token,
    decode_verification_token,
    hash_password,
    password_fingerprint,
    verify_password,
)

router = APIRouter(prefix="/auth", tags=["auth"])

# Used so a login for an unknown email costs the same time as a real one.
_DUMMY_HASH = hash_password("dummy-password-for-timing")


def _token_response(user: dict) -> dict:
    return format_token(create_access_token(user["id"], user["role"]), user)


# Stops repeated clicks (or abuse) from flooding someone's inbox. Kept in memory, so it resets on restart.
RESEND_COOLDOWN_SECONDS = 60
_last_sent: dict[str, float] = {}


def _cooldown_active(email: str) -> bool:
    return time.monotonic() - _last_sent.get(email, -1e9) < RESEND_COOLDOWN_SECONDS


def _mark_sent(email: str) -> None:
    _last_sent[email] = time.monotonic()


def _link(token: str) -> str:
    return f"{settings['public_url']}/api/auth/verify-email?token={quote(token)}"


def _queue_verification_email(background: BackgroundTasks, user: dict) -> bool:
    """Queue a link for an existing (unverified) account. Returns False if one was sent very recently."""
    if _cooldown_active(user["email"]):
        return False
    _mark_sent(user["email"])
    token = create_verification_token(user["id"], user["email"])
    background.add_task(send_verification_email, user["email"], user["name"], _link(token))
    return True


def _queue_registration_email(background: BackgroundTasks, pending: dict) -> bool:
    """Queue a link for a sign-up that has no account yet. Returns False if one was sent very recently."""
    if _cooldown_active(pending["email"]):
        return False
    _mark_sent(pending["email"])
    token = create_registration_token(pending["id"], pending["email"])
    background.add_task(send_verification_email, pending["email"], pending["name"], _link(token))
    return True


@router.post("/google")
def google_login(data: dict = Body(...), db: Session = Depends(get_db)):
    """Verify a Google Identity Services ID token and issue the normal SmartSkinAI session."""
    credential = data.get("credential") if isinstance(data, dict) else None
    if not isinstance(credential, str) or not credential:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Google credential is required.")
    client_id = settings.get("google_client_id")
    if not client_id:
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE, "Google sign-in is not configured on the server.")
    try:
        from google.oauth2 import id_token
        from google.auth.transport import requests as google_requests
        claims = id_token.verify_oauth2_token(credential, google_requests.Request(), client_id)
    except Exception as e:
        print(f"[GOOGLE AUTH ERROR] {type(e).__name__}: {e}")
        raise HTTPException(
        status.HTTP_401_UNAUTHORIZED,
        "Google sign-in could not be verified. Please try again."
    )
    email = str(claims.get("email", "")).lower().strip()
    name = str(claims.get("name") or claims.get("given_name") or "Google User").strip()[:100]
    if not email or claims.get("email_verified") is not True:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Google account email is not verified.")
    user = get_user_by_email(db, email)
    if user:
        if not user["is_active"]:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "This account has been deactivated.")
        # A Google-verified identity also verifies the matching existing account.
        if not user.get("email_verified"):
            user = update_user(db, user["id"], {"email_verified": True})
    else:
        try:
            user = create_user(db, {
                "name": name, "email": email,
                "password_hash": hash_password(__import__("secrets").token_urlsafe(48)),
                "role": "user", "email_verified": True, "is_active": True,
                "skin_type": "Not sure", "sensitivity_level": "Unsure",
                "age_range": "", "concerns": [], "skincare_goals": [],
                "routine_steps": [], "sensitivities": [], "preferences": [],
            })
        except IntegrityError:
            db.rollback()
            user = get_user_by_email(db, email)
            if not user:
                raise HTTPException(status.HTTP_409_CONFLICT, "Could not create your account. Please try again.")
    return _token_response(user)


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(background: BackgroundTasks, data: dict = Body(...), db: Session = Depends(get_db)):
    body = validate_register(data)
    email = body["email"].lower()
    if get_user_by_email(db, email):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email address already exists.")

    if settings["require_email_verification"]:
        # No account is created yet. The details wait in `pending_registrations` and the
        # link is emailed right now, inside this request, so a failure can be reported.
        if _cooldown_active(email):
            raise HTTPException(
                status.HTTP_429_TOO_MANY_REQUESTS,
                f"A verification link was just sent to {email}. Check your inbox and spam folder, or try again in a minute.",
            )
        purge_expired_pending(db)
        pending = save_pending(
            db,
            {
                "email": email,
                "name": body["name"],
                "password_hash": hash_password(body["password"]),
                "skin_type": body["skin_type"],
                "sensitivity_level": body["sensitivity_level"],
            },
        )
        token = create_registration_token(pending["id"], email)
        if not send_verification_email(email, pending["name"], _link(token)):
            delete_pending(db, pending["id"])
            raise HTTPException(
                status.HTTP_502_BAD_GATEWAY,
                "We could not send the verification email. Check that the address is correct. If it is, the server's "
                "email settings need attention: the exact reason is printed in the backend terminal (look for [EMAIL] FAILED).",
            )
        _mark_sent(email)
        return format_register_response(
            message=f"We sent a verification link to {email}. Your account will be created once you open it, then you can sign in.",
            email=email,
            verification_required=True,
        )

    # Verification switched off: create the account straight away.
    # Role is always 'user' here. Admins are seeded from environment variables (see main.py).
    try:
        user = create_user(
            db,
            {
                "name": body["name"],
                "email": email,
                "password_hash": hash_password(body["password"]),
                "role": "user",
                "email_verified": False,
                "skin_type": body["skin_type"],
                "sensitivity_level": body["sensitivity_level"],
                "age_range": "",
                "concerns": [],
                "skincare_goals": [],
                "routine_steps": [],
                "sensitivities": [],
                "preferences": [],
            },
        )
    except IntegrityError:
        # Two simultaneous sign-ups with the same email: the unique index catches the second one.
        db.rollback()
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email address already exists.")
    _queue_verification_email(background, user)
    tr = _token_response(user)
    return format_register_response(
        message="Account created.",
        email=user["email"],
        verification_required=False,
        access_token=tr["accessToken"],
        user=user,
    )


def _verification_required(background: BackgroundTasks, email: str, queued: bool) -> JSONResponse:
    if queued:
        detail = f"Please verify your email address first. We just sent a new verification link to {email}."
    else:
        detail = "Please verify your email address first. A link was sent a moment ago, so check your inbox and spam folder."
    # Returned (not raised) so the email is still sent after the response.
    return JSONResponse(status_code=status.HTTP_403_FORBIDDEN, content={"detail": detail}, background=background)


@router.post("/login")
def login(background: BackgroundTasks, data: dict = Body(...), db: Session = Depends(get_db)):
    body = validate_login(data)
    user = get_user_by_email(db, body["email"])
    # A sign-up that has not been verified yet has no user row, only a pending one.
    pending = None if user or not settings["require_email_verification"] else get_pending_by_email(db, body["email"])
    stored_hash = user["password_hash"] if user else pending["password_hash"] if pending else _DUMMY_HASH
    ok = verify_password(body["password"], stored_hash)
    if not ok or not (user or pending):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password.")
    if pending:
        # Correct password but the email link has not been opened yet: send a fresh link.
        return _verification_required(background, pending["email"], _queue_registration_email(background, pending))
    if not user["is_active"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This account has been deactivated.")
    if settings["require_email_verification"] and not user["email_verified"]:
        # Older account that was created before verification was switched on.
        return _verification_required(background, user["email"], _queue_verification_email(background, user))
    return _token_response(user)


def _page(title: str, message: str, ok: bool) -> str:
    colour = "#0d9488" if ok else "#dc2626"
    button = (
        f'<p><a href="{settings["frontend_url"]}" style="background:{colour};color:#fff;padding:10px 20px;'
        'border-radius:6px;text-decoration:none">Continue to SmartSkinAI</a></p>'
        if ok
        else ""
    )
    return f"""<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title></head><body style="font-family:Arial,sans-serif;display:flex;justify-content:center;padding:60px 16px">
<div style="max-width:420px;text-align:center"><h2 style="color:{colour}">{title}</h2><p>{message}</p>{button}</div></body></html>"""


def _verified_redirect() -> RedirectResponse:
    # Success: open the SmartSkinAI website on its sign-in page
    return RedirectResponse(f"{settings['frontend_url']}/login?verified=1", status_code=status.HTTP_303_SEE_OTHER)


def _invalid_link_page() -> HTMLResponse:
    return HTMLResponse(
        _page("Link not valid", "This verification link is invalid or has expired. Request a new one from the app.", False),
        status_code=400,
    )


@router.get("/verify-email", response_class=HTMLResponse)
def verify_email(token: str, db: Session = Depends(get_db)):
    """The link in the email opens this page. For a new sign-up this is where the account is created."""
    registration = decode_registration_token(token)
    if registration:
        pending = get_pending_by_id(db, registration["sub"])
        if pending and pending["email"] == registration.get("email"):
            if not get_user_by_email(db, pending["email"]):
                try:
                    create_user(
                        db,
                        {
                            "name": pending["name"],
                            "email": pending["email"],
                            "password_hash": pending["password_hash"],
                            "role": "user",
                            "email_verified": True,
                            "skin_type": pending["skin_type"],
                            "sensitivity_level": pending["sensitivity_level"],
                            "age_range": "",
                            "concerns": [],
                            "skincare_goals": [],
                            "routine_steps": [],
                            "sensitivities": [],
                            "preferences": [],
                        },
                    )
                except IntegrityError:
                    db.rollback()  # the link was opened twice at the same moment
            delete_pending(db, pending["id"])
            return _verified_redirect()
        # Link opened a second time: the account already exists, so just send them to sign in.
        existing = get_user_by_email(db, registration.get("email"))
        if existing and existing["email_verified"]:
            return _verified_redirect()
        return _invalid_link_page()

    # Older accounts that exist but were never verified.
    payload = decode_verification_token(token)
    user = get_user_by_id(db, payload["sub"]) if payload else None
    if not payload or not user or user["email"] != payload.get("email"):
        return _invalid_link_page()
    if not user["email_verified"]:
        update_user(db, user["id"], {"email_verified": True})
    return _verified_redirect()


@router.post("/resend-verification", status_code=status.HTTP_202_ACCEPTED)
def resend_verification(background: BackgroundTasks, data: dict = Body(...), db: Session = Depends(get_db)):
    body = validate_resend_verification(data)
    user = get_user_by_email(db, body["email"])
    if user:
        if user["is_active"] and not user["email_verified"]:
            _queue_verification_email(background, user)
    else:
        pending = get_pending_by_email(db, body["email"])
        if pending:
            _queue_registration_email(background, pending)
    # Same answer either way, so this cannot be used to find out which emails are registered.
    return format_message("If that email has an unverified account, a new verification link has been sent.")


@router.post("/forgot-password", status_code=status.HTTP_202_ACCEPTED)
def forgot_password(background: BackgroundTasks, data: dict = Body(...), db: Session = Depends(get_db)):
    """Email a password-reset link. The answer is identical whether or not the email has an account."""
    body = validate_forgot_password(data)
    user = get_user_by_email(db, body["email"])
    key = f"reset:{body['email'].lower()}"
    if user and user["is_active"] and not _cooldown_active(key):
        _mark_sent(key)
        token = create_reset_token(user["id"], user["password_hash"])
        link = f"{settings['frontend_url']}/reset-password?token={quote(token)}"
        background.add_task(send_password_reset_email, user["email"], user["name"], link)
    return format_message("If an account exists for that email, a password reset link has been sent.")


@router.post("/reset-password")
def reset_password(data: dict = Body(...), db: Session = Depends(get_db)):
    """Set a new password using the link from the email. A link works once."""
    body = validate_reset_password(data)
    payload = decode_reset_token(body["token"])
    user = get_user_by_id(db, payload["sub"]) if payload else None
    # The fingerprint no longer matches once the password has changed, so used links stop working.
    if (
        not payload
        or not user
        or not user["is_active"]
        or payload.get("pwf") != password_fingerprint(user["password_hash"])
    ):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "This reset link is invalid or has expired. Request a new one.")
    # Opening the emailed link also proves the person owns the address.
    update_user(db, user["id"], {"password_hash": hash_password(body["new_password"]), "email_verified": True})
    return format_message("Your password has been updated. You can sign in now.")


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return format_user(user)


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(data: dict = Body(...), user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    body = validate_password_change(data)
    if not verify_password(body["current_password"], user["password_hash"]):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is incorrect.")
    update_user(db, user["id"], {"password_hash": hash_password(body["new_password"])})
