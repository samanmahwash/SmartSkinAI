
import uuid
from datetime import datetime, timezone

from sqlalchemy import (
    Table, Column, JSON, Boolean, DateTime,
    String, Text
)

from .database import metadata


def new_id():
    return f"usr_{uuid.uuid4().hex[:12]}"


def new_pending_id():
    return f"pnd_{uuid.uuid4().hex[:12]}"


def now():
    return datetime.now(timezone.utc)


users = Table(
    "users",
    metadata,

    Column("id", String(32), primary_key=True, default=new_id),
    Column("name", String(100), nullable=False),
    Column("email", String(254), unique=True, index=True, nullable=False),
    Column("password_hash", String(100), nullable=False),
    Column("role", String(10), default="user"),
    Column("is_active", Boolean, default=True),
    Column("email_verified", Boolean, default=False),

    Column("age_range", String(20), default=""),
    Column("bio", Text, nullable=True),
    Column("skin_type", String(20), default="Not sure"),
    Column("sensitivity_level", String(20), nullable=True),

    Column("concerns", JSON, default=list),
    Column("skincare_goals", JSON, default=list),
    Column("routine_steps", JSON, default=list),
    Column("sensitivities", JSON, default=list),
    Column("preferences", JSON, default=list),

    Column("notifications_enabled", Boolean, default=True),
    Column("onboarding_completed", Boolean, default=False),

    Column("created_at", DateTime(timezone=True), default=now),
    Column("updated_at", DateTime(timezone=True), default=now, onupdate=now)
)


# Sign-ups waiting for their email link. A real row in `users` is only created
# once the link is opened, so unverified sign-ups never become accounts.
pending_registrations = Table(
    "pending_registrations",
    metadata,

    Column("id", String(32), primary_key=True, default=new_pending_id),
    Column("email", String(254), unique=True, index=True, nullable=False),
    Column("name", String(100), nullable=False),
    Column("password_hash", String(100), nullable=False),
    Column("skin_type", String(20), nullable=False),
    Column("sensitivity_level", String(20), nullable=True),

    Column("created_at", DateTime(timezone=True), default=now),
)
