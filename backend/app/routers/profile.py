from fastapi import APIRouter, Body, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import profiling
from ..crud import delete_user, update_user
from ..database import get_db
from ..deps import get_current_user
from ..schemas import (
    format_profile_summary,
    format_user,
    validate_onboarding,
    validate_profile_update,
)

router = APIRouter(prefix="/profile", tags=["profile"])

# These columns are not nullable, so a null sent by the client is ignored.
NON_NULLABLE_FIELDS = ("name", "skin_type", "age_range", "notifications_enabled")


@router.get("")
def get_profile(user: dict = Depends(get_current_user)):
    return format_user(user)


@router.patch("")
def update_profile(data: dict = Body(...), user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    # Only fields the client actually sent are validated and changed.
    changes = {
        field: value
        for field, value in validate_profile_update(data).items()
        if not (value is None and field in NON_NULLABLE_FIELDS)
    }
    return format_user(update_user(db, user["id"], changes))


@router.post("/onboarding")
def complete_onboarding(data: dict = Body(...), user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    changes = validate_onboarding(data)
    changes["onboarding_completed"] = True
    return format_user(update_user(db, user["id"], changes))


@router.get("/summary")
def profile_summary(user: dict = Depends(get_current_user)):
    """Derived profile: completion score, tags, ingredient rules, and ML feature vector."""
    return format_profile_summary(**profiling.build_summary(user))


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    if user["role"] == "admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Admin accounts cannot be deleted here.")
    delete_user(db, user["id"])
