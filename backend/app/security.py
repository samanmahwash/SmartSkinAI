from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from .config import settings


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode("utf-8"), password_hash.encode("utf-8"))
    except ValueError:
        return False


def create_access_token(user_id: str, role: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "role": role,
        "iat": now,
        "exp": now + timedelta(minutes=settings["token_expire_minutes"]),
    }
    return jwt.encode(payload, settings["secret_key"], algorithm=settings["jwt_algorithm"])


def decode_access_token(token: str) -> dict | None:
    try:
        payload = jwt.decode(token, settings["secret_key"], algorithms=[settings["jwt_algorithm"]])
    except jwt.PyJWTError:
        return None
    # Email-verification tokens are signed with the same key; they must never work as login tokens.
    if payload.get("purpose"):
        return None
    return payload


def create_verification_token(user_id: str, email: str) -> str:
    now = datetime.now(timezone.utc)
    payload = {
        "sub": user_id,
        "email": email,
        "purpose": "verify_email",
        "iat": now,
        "exp": now + timedelta(hours=settings["verify_expire_hours"]),
    }
    return jwt.encode(payload, settings["secret_key"], algorithm=settings["jwt_algorithm"])


def decode_verification_token(token: str) -> dict | None:
    try:
        payload = jwt.decode(token, settings["secret_key"], algorithms=[settings["jwt_algorithm"]])
    except jwt.PyJWTError:
        return None
    if payload.get("purpose") != "verify_email":
        return None
    return payload
