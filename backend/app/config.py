"""Runtime configuration, read from environment variables."""
import os
import secrets
import warnings
from dataclasses import dataclass, field


def _split(value: str) -> list[str]:
    return [v.strip() for v in value.split(",") if v.strip()]


@dataclass(frozen=True)
class Settings:
    secret_key: str = field(default_factory=lambda: os.getenv("SMARTSKIN_SECRET_KEY", ""))
    database_url: str = field(default_factory=lambda: os.getenv("SMARTSKIN_DATABASE_URL", "sqlite:///./smartskin.db"))
    cors_origins: list[str] = field(
        default_factory=lambda: _split(
            os.getenv("SMARTSKIN_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        )
    )
    token_expire_minutes: int = field(default_factory=lambda: int(os.getenv("SMARTSKIN_TOKEN_EXPIRE_MINUTES", "720")))
    admin_email: str = field(default_factory=lambda: os.getenv("SMARTSKIN_ADMIN_EMAIL", "admin@smartskin.ai"))
    admin_password: str = field(default_factory=lambda: os.getenv("SMARTSKIN_ADMIN_PASSWORD", ""))
    jwt_algorithm: str = "HS256"

    # --- Email verification ---
    # Link in the email points here (the backend's public address) ...
    public_url: str = field(default_factory=lambda: os.getenv("SMARTSKIN_PUBLIC_URL", "http://localhost:8000").rstrip("/"))
    # ... and the "continue" button on the success page points to the website.
    frontend_url: str = field(default_factory=lambda: os.getenv("SMARTSKIN_FRONTEND_URL", "http://localhost:5173").rstrip("/"))
    require_email_verification: bool = field(
        default_factory=lambda: os.getenv("SMARTSKIN_REQUIRE_EMAIL_VERIFICATION", "true").lower() in ("1", "true", "yes")
    )
    verify_expire_hours: int = field(default_factory=lambda: int(os.getenv("SMARTSKIN_VERIFY_EXPIRE_HOURS", "24")))

    # --- SMTP (leave SMARTSKIN_SMTP_HOST empty to print the link in the terminal instead) ---
    smtp_host: str = field(default_factory=lambda: os.getenv("SMARTSKIN_SMTP_HOST", ""))
    smtp_port: int = field(default_factory=lambda: int(os.getenv("SMARTSKIN_SMTP_PORT", "587")))
    smtp_user: str = field(default_factory=lambda: os.getenv("SMARTSKIN_SMTP_USER", ""))
    smtp_password: str = field(default_factory=lambda: os.getenv("SMARTSKIN_SMTP_PASSWORD", ""))
    mail_from: str = field(default_factory=lambda: os.getenv("SMARTSKIN_MAIL_FROM", "") or os.getenv("SMARTSKIN_SMTP_USER", ""))


def get_settings() -> Settings:
    s = Settings()
    if not s.secret_key:
        # Dev convenience only: tokens stop working after every restart.
        warnings.warn("SMARTSKIN_SECRET_KEY not set; using a random key for this process only.")
        object.__setattr__(s, "secret_key", secrets.token_urlsafe(48))
    return s


settings = get_settings()
