import uuid
from datetime import datetime, timezone

from sqlalchemy import JSON, Boolean, DateTime, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from .database import Base


def _new_id() -> str:
    return f"usr_{uuid.uuid4().hex[:12]}"


def _now() -> datetime:
    return datetime.now(timezone.utc)


class User(Base):
    """One row per account. List-type profile fields are stored as JSON arrays."""

    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(32), primary_key=True, default=_new_id)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(254), unique=True, index=True)
    password_hash: Mapped[str] = mapped_column(String(100))
    role: Mapped[str] = mapped_column(String(10), default="user")
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    email_verified: Mapped[bool] = mapped_column(Boolean, default=False)

    age_range: Mapped[str] = mapped_column(String(20), default="")
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    skin_type: Mapped[str] = mapped_column(String(20), default="Not sure")
    sensitivity_level: Mapped[str | None] = mapped_column(String(20), nullable=True)
    concerns: Mapped[list] = mapped_column(JSON, default=list)
    skincare_goals: Mapped[list] = mapped_column(JSON, default=list)
    routine_steps: Mapped[list] = mapped_column(JSON, default=list)
    sensitivities: Mapped[list] = mapped_column(JSON, default=list)
    preferences: Mapped[list] = mapped_column(JSON, default=list)

    notifications_enabled: Mapped[bool] = mapped_column(Boolean, default=True)
    onboarding_completed: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=_now, onupdate=_now)
