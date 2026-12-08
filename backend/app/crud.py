"""Functional data-access layer: plain functions over the `users` Table.

Every function takes a SQLAlchemy session and returns plain dicts (or None),
never ORM objects.
"""

from datetime import datetime, timedelta, timezone

from sqlalchemy import delete, func, insert, or_, select, update

from .models import pending_registrations, users

"""Sign-ups that were never confirmed are removed after this many days."""
PENDING_MAX_AGE_DAYS = 7


def row_to_dict(row):
    """Convert a row mapping to a plain dict (None stays None)."""
    return dict(row) if row is not None else None


def get_user_by_id(db, user_id):
    if not user_id:
        return None
    row = db.execute(
        select(users).where(users.c.id == user_id)
    ).mappings().first()
    return row_to_dict(row)


def get_user_by_email(db, email):
    row = db.execute(
        select(users).where(users.c.email == (email or "").lower())
    ).mappings().first()
    return row_to_dict(row)


def admin_exists(db):
    row = db.execute(
        select(users.c.id).where(users.c.role == "admin").limit(1)
    ).first()
    return row is not None


def create_user(db, values):
    """Insert a user and return the stored row as a dict."""
    result = db.execute(insert(users).values(**values))
    db.commit()
    return get_user_by_id(db, result.inserted_primary_key[0])


def update_user(db, user_id, changes):
    """Apply only the given column changes and return the fresh row."""
    if changes:
        db.execute(
            update(users).where(users.c.id == user_id).values(**changes)
        )
        db.commit()
    return get_user_by_id(db, user_id)


def delete_user(db, user_id):
    db.execute(delete(users).where(users.c.id == user_id))
    db.commit()


def list_users(db, q=None, role=None, skip=0, limit=50):
    """Search/filter users. Returns (total, items)."""
    stmt = select(users)

    if q:
        like = f"%{q.strip().lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(users.c.name).like(like),
                func.lower(users.c.email).like(like),
            )
        )

    if role:
        stmt = stmt.where(users.c.role == role)

    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0

    rows = db.execute(
        stmt.order_by(users.c.created_at.desc()).offset(skip).limit(limit)
    ).mappings().all()

    return total, [dict(r) for r in rows]


def all_users(db):
    rows = db.execute(select(users)).mappings().all()
    return [dict(r) for r in rows]


# ---------- Pending (unverified) registrations ----------

def get_pending_by_id(db, pending_id):
    if not pending_id:
        return None
    row = db.execute(
        select(pending_registrations).where(pending_registrations.c.id == pending_id)
    ).mappings().first()
    return row_to_dict(row)


def get_pending_by_email(db, email):
    row = db.execute(
        select(pending_registrations).where(
            pending_registrations.c.email == (email or "").lower()
        )
    ).mappings().first()
    return row_to_dict(row)


def save_pending(db, values):
    """Store a sign-up waiting for verification (replaces an older one for the same email)."""
    db.execute(
        delete(pending_registrations).where(
            pending_registrations.c.email == values["email"]
        )
    )
    result = db.execute(insert(pending_registrations).values(**values))
    db.commit()
    return get_pending_by_id(db, result.inserted_primary_key[0])


def delete_pending(db, pending_id):
    db.execute(
        delete(pending_registrations).where(pending_registrations.c.id == pending_id)
    )
    db.commit()


def purge_expired_pending(db):
    cutoff = datetime.now(timezone.utc) - timedelta(days=PENDING_MAX_AGE_DAYS)
    db.execute(
        delete(pending_registrations).where(pending_registrations.c.created_at < cutoff)
    )
    db.commit()
