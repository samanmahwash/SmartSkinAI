"""Pydantic schemas. JSON field names are camelCase to match the React `UserProfile` type."""
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from pydantic.alias_generators import to_camel

SkinType = Literal["Oily", "Dry", "Combination", "Normal", "Sensitive", "Not sure"]
SensitivityLevel = Literal["Sensitive", "Not sensitive", "Unsure"]


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True, from_attributes=True)


def _clean_list(values: list[str]) -> list[str]:
    """Trim, drop blanks, de-duplicate (case-insensitive) while keeping order."""
    seen, out = set(), []
    for v in values:
        v = v.strip()
        if v and v.lower() not in seen:
            seen.add(v.lower())
            out.append(v)
    return out


ShortStr = Field(max_length=80)


class _ListFieldsMixin(BaseModel):
    @field_validator("concerns", "skincare_goals", "routine_steps", "sensitivities", "preferences", check_fields=False)
    @classmethod
    def _lists(cls, v):
        if v is None:
            return v
        if len(v) > 30:
            raise ValueError("too many items (max 30)")
        if any(len(x) > 80 for x in v):
            raise ValueError("each item must be at most 80 characters")
        return _clean_list(v)


class UserOut(CamelModel):
    id: str
    name: str
    email: str
    role: Literal["user", "admin"]
    age_range: str
    bio: str | None = None
    skin_type: SkinType
    sensitivity_level: SensitivityLevel | None = None
    concerns: list[str]
    skincare_goals: list[str]
    routine_steps: list[str]
    sensitivities: list[str]
    preferences: list[str]
    notifications_enabled: bool
    onboarding_completed: bool
    is_active: bool
    email_verified: bool = True
    created_at: str

    @field_validator("created_at", mode="before")
    @classmethod
    def format_created_at(cls, value):
        """Convert datetime values into YYYY-MM-DD strings."""
        if isinstance(value, datetime):
            return value.date().isoformat()
        return value
    
class TokenOut(CamelModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Requests ----------
class RegisterIn(CamelModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    skin_type: SkinType = "Not sure"
    sensitivity_level: SensitivityLevel = "Unsure"

    @field_validator("name")
    @classmethod
    def _strip(cls, v):
        v = v.strip()
        if not v:
            raise ValueError("name must not be blank")
        return v


class LoginIn(CamelModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class ChangePasswordIn(CamelModel):
    current_password: str
    new_password: str = Field(min_length=8, max_length=128)


class ProfileUpdate(_ListFieldsMixin, CamelModel):
    """Partial update: only fields that are sent get changed."""

    name: str | None = Field(default=None, min_length=1, max_length=100)
    age_range: str | None = Field(default=None, max_length=20)
    bio: str | None = Field(default=None, max_length=500)
    skin_type: SkinType | None = None
    sensitivity_level: SensitivityLevel | None = None
    concerns: list[str] | None = None
    skincare_goals: list[str] | None = None
    routine_steps: list[str] | None = None
    sensitivities: list[str] | None = None
    preferences: list[str] | None = None
    notifications_enabled: bool | None = None


class OnboardingIn(_ListFieldsMixin, CamelModel):
    """Full onboarding wizard submission. Marks onboarding as completed."""

    age_range: str = Field(max_length=20)
    skin_type: SkinType
    sensitivity_level: SensitivityLevel = "Unsure"
    concerns: list[str] = []
    skincare_goals: list[str] = []
    routine_steps: list[str] = []
    sensitivities: list[str] = []
    preferences: list[str] = []


class ResendVerificationIn(CamelModel):
    email: EmailStr


class MessageOut(CamelModel):
    message: str


class StatusIn(CamelModel):
    is_active: bool


# ---------- Profiling output ----------
class ProfileSummaryOut(CamelModel):
    completion_percent: int
    missing_sections: list[str]
    tags: list[str]
    focus_areas: list[str]
    ingredient_rules: dict
    ml_features: dict


class RegisterOut(CamelModel):
    """Sign-up result. When email verification is required there is no token: the user must open the emailed link first."""

    message: str
    email: str
    verification_required: bool
    access_token: str | None = None
    token_type: str = "bearer"
    user: UserOut | None = None


class UserListOut(CamelModel):
    total: int
    items: list[UserOut]


class AdminStatsOut(CamelModel):
    total_users: int
    active_users: int
    onboarding_completed: int
    by_skin_type: dict[str, int]
    avg_completion_percent: float
