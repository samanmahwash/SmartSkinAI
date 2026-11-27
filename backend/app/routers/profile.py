from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from .. import profiling
from ..database import get_db
from ..deps import get_current_user
from ..models import User
from ..schemas import OnboardingIn, ProfileSummaryOut, ProfileUpdate, UserOut

router = APIRouter(prefix="/profile", tags=["profile"])


@router.get("", response_model=UserOut)
def get_profile(user: User = Depends(get_current_user)):
    return user


@router.patch("", response_model=UserOut)
def update_profile(body: ProfileUpdate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # exclude_unset: only fields the client actually sent are changed.
    for field, value in body.model_dump(exclude_unset=True).items():
        if value is None and field in ("name", "skin_type", "age_range", "notifications_enabled"):
            continue  # these columns are not nullable
        setattr(user, field, value)
    db.commit()
    return user


@router.post("/onboarding", response_model=UserOut)
def complete_onboarding(body: OnboardingIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    for field, value in body.model_dump().items():
        setattr(user, field, value)
    user.onboarding_completed = True
    db.commit()
    return user


@router.get("/summary", response_model=ProfileSummaryOut)
def profile_summary(user: User = Depends(get_current_user)):
    """Derived profile: completion score, tags, ingredient rules, and ML feature vector."""
    return profiling.build_summary(user)


@router.delete("", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role == "admin":
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Admin accounts cannot be deleted here.")
    db.delete(user)
    db.commit()
