from fastapi import APIRouter, Body, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from .. import profiling
from ..crud import all_users, delete_user, get_user_by_id, list_users as find_users, update_user
from ..database import get_db
from ..deps import require_admin
from ..schemas import format_admin_stats, format_user, format_user_list, validate_status

router = APIRouter(prefix="/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/users")
def list_users(
    q: str | None = Query(default=None, max_length=100, description="Search name or email"),
    role: str | None = Query(default=None, pattern="^(user|admin)$"),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    total, items = find_users(db, q=q, role=role, skip=skip, limit=limit)
    return format_user_list(total, items)


@router.get("/users/{user_id}")
def get_user(user_id: str, db: Session = Depends(get_db)):
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found.")
    return format_user(user)


@router.delete("/users/{user_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_user(user_id: str, admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found.")
    if user["id"] == admin["id"]:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You cannot delete your own account.")
    if user["role"] == "admin":
        admin_count = sum(1 for item in all_users(db) if item["role"] == "admin")
        if admin_count <= 1:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "The last admin account cannot be deleted.")
    delete_user(db, user_id)
    return None


@router.patch("/users/{user_id}/status")
def set_user_status(user_id: str, data: dict = Body(...), admin: dict = Depends(require_admin), db: Session = Depends(get_db)):
    is_active = validate_status(data)["is_active"]
    user = get_user_by_id(db, user_id)
    if not user:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "User not found.")
    if user["id"] == admin["id"] and not is_active:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "You cannot deactivate your own account.")
    return format_user(update_user(db, user_id, {"is_active": is_active}))


@router.get("/stats")
def stats(db: Session = Depends(get_db)):
    users = all_users(db)
    by_type: dict[str, int] = {}
    for u in users:
        skin_type = u["skin_type"] or "Not sure"
        by_type[skin_type] = by_type.get(skin_type, 0) + 1
    avg = sum(profiling.completion_percent(u) for u in users) / len(users) if users else 0.0
    return format_admin_stats(
        total_users=len(users),
        active_users=sum(1 for u in users if u["is_active"]),
        onboarding_completed=sum(1 for u in users if u["onboarding_completed"]),
        by_skin_type=by_type,
        avg_completion_percent=round(avg, 1),
    )
