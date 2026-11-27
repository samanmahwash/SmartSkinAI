from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from .. import profiling
from ..database import get_db
from ..deps import require_admin
from ..models import User
from ..schemas import AdminStatsOut, StatusIn, UserListOut, UserOut

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/users", response_model=UserListOut)
def list_users(
    q: str | None = Query(default=None, max_length=100, description="Search name or email"),
    role: str | None = Query(default=None, pattern="^(user|admin)$"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    stmt = select(User)
    if q:
        like = f"%{q.strip().lower()}%"
        stmt = stmt.where(or_(func.lower(User.name).like(like), func.lower(User.email).like(like)))
    if role:
        stmt = stmt.where(User.role == role)
    total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
    items = db.scalars(stmt.order_by(User.created_at.desc()).offset(skip).limit(limit)).all()
    return {"total": total, "items": items}


@router.get("/users/{user_id}", response_model=UserOut)
def get_user(user_id: str, db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found.")
    return user


@router.patch("/users/{user_id}/status", response_model=UserOut)
def set_user_status(user_id: str, body: StatusIn, admin: User = Depends(require_admin), db: Session = Depends(get_db)):
    user = db.get(User, user_id)
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found.")
    if user.id == admin.id and not body.is_active:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You cannot deactivate your own account.")
    user.is_active = body.is_active
    db.commit()
    return user


@router.get("/stats", response_model=AdminStatsOut)
def stats(db: Session = Depends(get_db)):
    users = db.scalars(select(User)).all()
    by_type: dict[str, int] = {}
    for u in users:
        by_type[u.skin_type] = by_type.get(u.skin_type, 0) + 1
    avg = sum(profiling.completion_percent(u) for u in users) / len(users) if users else 0.0
    return {
        "total_users": len(users),
        "active_users": sum(1 for u in users if u.is_active),
        "onboarding_completed": sum(1 for u in users if u.onboarding_completed),
        "by_skin_type": by_type,
        "avg_completion_percent": round(avg, 1),
    }
