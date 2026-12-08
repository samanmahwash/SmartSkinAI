
"""Functional runtime configuration from environment variables."""

import os
import secrets
import warnings

from dotenv import load_dotenv

# Read backend/.env (if present) before any os.getenv() call below.
load_dotenv()


# ---------- Configuration helpers ----------

def split_values(value):
    """Split comma-separated values and remove empty entries."""
    return [item.strip() for item in value.split(",") if item.strip()]


def get_bool(value, default=False):
    """Convert an environment variable into a boolean."""
    if value is None:
        return default

    return value.strip().lower() in ("1", "true", "yes")


def get_int(name, default):
    """Read and convert an integer environment variable."""
    try:
        return int(os.getenv(name, str(default)))
    except ValueError:
        raise ValueError(
            f"Environment variable {name} must contain an integer"
        )


def get_settings():
    """Load application configuration into a dictionary."""

    secret_key = os.getenv("SMARTSKIN_SECRET_KEY", "")

    if not secret_key:
        warnings.warn(
            "SMARTSKIN_SECRET_KEY not set; "
            "using a random key for this process only."
        )
        secret_key = secrets.token_urlsafe(48)

    smtp_user = os.getenv("SMARTSKIN_SMTP_USER", "")

    return {
        "secret_key": secret_key,
        "google_client_id": os.getenv("GOOGLE_CLIENT_ID", ""),

        # Database
        "database_url": os.getenv(
            "SMARTSKIN_DATABASE_URL",
            "sqlite:///./smartskin.db"
        ),

        # CORS
        "cors_origins": split_values(
            os.getenv(
                "SMARTSKIN_CORS_ORIGINS",
                "http://localhost:5173,http://127.0.0.1:5173"
            )
        ),

        # Authentication
        "token_expire_minutes": get_int(
            "SMARTSKIN_TOKEN_EXPIRE_MINUTES", 720
        ),
        "admin_email": os.getenv(
            "SMARTSKIN_ADMIN_EMAIL",
            "admin@smartskin.ai"
        ),
        "admin_password": os.getenv(
            "SMARTSKIN_ADMIN_PASSWORD",
            ""
        ),
        "jwt_algorithm": "HS256",

        # Email verification
        "public_url": os.getenv(
            "SMARTSKIN_PUBLIC_URL",
            "http://localhost:8000"
        ).rstrip("/"),

        "frontend_url": os.getenv(
            "SMARTSKIN_FRONTEND_URL",
            "http://localhost:5173"
        ).rstrip("/"),

        "require_email_verification": get_bool(
            os.getenv("SMARTSKIN_REQUIRE_EMAIL_VERIFICATION"),
            True
        ),

        "verify_expire_hours": get_int(
            "SMARTSKIN_VERIFY_EXPIRE_HOURS", 24
        ),

        # Password reset link lifetime
        "reset_expire_minutes": get_int(
            "SMARTSKIN_RESET_EXPIRE_MINUTES", 60
        ),

        # SMTP
        "smtp_host": os.getenv("SMARTSKIN_SMTP_HOST", ""),
        "smtp_port": get_int("SMARTSKIN_SMTP_PORT", 587),
        "smtp_user": smtp_user,
        "smtp_password": os.getenv(
            "SMARTSKIN_SMTP_PASSWORD",
            ""
        ),
        "mail_from": os.getenv(
            "SMARTSKIN_MAIL_FROM",
            ""
        ) or smtp_user,
    }


# Load configuration once when the application starts.
settings = get_settings()
