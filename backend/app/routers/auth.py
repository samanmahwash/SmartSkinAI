import time
from urllib.parse import quote

from fastapi import APIRouter, BackgroundTasks, Body, Depends, HTTPException, status
from fastapi.responses import HTMLResponse, JSONResponse, RedirectResponse
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from ..config import settings
from ..crud import create_user, get_user_by_email, get_user_by_id, update_user
from ..database import get_db
from ..deps import get_current_user
from ..emailer import send_verification_email
from ..schemas import (
    format_message,
    format_register_response,
    format_token,
    format_user,
    validate_login,
    validate_password_change,
    validate_register,
    validate_resend_verification,
)
from ..security import (
    create_access_token,
    create_verification_token,
    decode_verification_token,
    hash_password,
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


def _queue_verification_email(background: BackgroundTasks, user: dict) -> bool:
    """Queue a verification email. Returns False if one was sent very recently."""
    now = time.monotonic()
    if now - _last_sent.get(user["id"], -1e9) < RESEND_COOLDOWN_SECONDS:
        return False
    _last_sent[user["id"]] = now
    token = create_verification_token(user["id"], user["email"])
    link = f"{settings['public_url']}/api/auth/verify-email?token={quote(token)}"
    background.add_task(send_verification_email, user["email"], user["name"], link)
    return True


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(background: BackgroundTasks, data: dict = Body(...), db: Session = Depends(get_db)):
    body = validate_register(data)
    email = body["email"].lower()
    if get_user_by_email(db, email):
        raise HTTPException(status.HTTP_409_CONFLICT, "An account with this email address already exists.")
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
    if settings["require_email_verification"]:
        # No token yet: the account only becomes usable after the emailed link is opened.
        return format_register_response(
            message=f"Account created. We sent a verification link to {user['email']}. Open it, then sign in.",
            email=user["email"],
            verification_required=True,
        )
    tr = _token_response(user)
    return format_register_response(
        message="Account created.",
        email=user["email"],
        verification_required=False,
        access_token=tr["accessToken"],
        user=user,
    )


@router.post("/login")
def login(background: BackgroundTasks, data: dict = Body(...), db: Session = Depends(get_db)):
    body = validate_login(data)
    user = get_user_by_email(db, body["email"])
    ok = verify_password(body["password"], user["password_hash"] if user else _DUMMY_HASH)
    if not user or not ok:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password.")
    if not user["is_active"]:
        raise HTTPException(status.HTTP_403_FORBIDDEN, "This account has been deactivated.")
    if settings["require_email_verification"] and not user["email_verified"]:
        # Correct password but email not confirmed yet: send a fresh link automatically.
        if _queue_verification_email(background, user):
            detail = f"Please verify your email address first. We just sent a new verification link to {user['email']}."
        else:
            detail = "Please verify your email address first. A link was sent a moment ago, so check your inbox and spam folder."
        # Returned (not raised) so the email is still sent after the response.
        return JSONResponse(status_code=status.HTTP_403_FORBIDDEN, content={"detail": detail}, background=background)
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


@router.get("/verify-email", response_class=HTMLResponse)
def verify_email(token: str, db: Session = Depends(get_db)):
    """The link in the email opens this page."""
    payload = decode_verification_token(token)
    user = get_user_by_id(db, payload["sub"]) if payload else None
    if not payload or not user or user["email"] != payload.get("email"):
            # Success: open the SmartSkinAI website on its sign-in page
        return RedirectResponse(f"{settings.frontend_url}/login?verified=1",
                             status_code=status.HTTP_303_SEE_OTHER)
    if not user["email_verified"]:
        update_user(db, user["id"], {"email_verified": True})
    # Success: open the SmartSkinAI website on its sign-in page
    return RedirectResponse(f"{settings['frontend_url']}/login?verified=1", status_code=status.HTTP_303_SEE_OTHER)


@router.post("/resend-verification", status_code=status.HTTP_202_ACCEPTED)
def resend_verification(background: BackgroundTasks, data: dict = Body(...), db: Session = Depends(get_db)):
    body = validate_resend_verification(data)
    user = get_user_by_email(db, body["email"])
    if user and user["is_active"] and not user["email_verified"]:
        _queue_verification_email(background, user)
    # Same answer either way, so this cannot be used to find out which emails are registered.
    return format_message("If that email has an unverified account, a new verification link has been sent.")


@router.get("/me")
def me(user: dict = Depends(get_current_user)):
    return format_user(user)


@router.post("/change-password", status_code=status.HTTP_204_NO_CONTENT)
def change_password(data: dict = Body(...), user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    body = validate_password_change(data)
    if not verify_password(body["current_password"], user["password_hash"]):
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Current password is incorrect.")
    update_user(db, user["id"], {"password_hash": hash_password(body["new_password"])})
