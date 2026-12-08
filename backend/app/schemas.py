
"""Functional request validation and response formatting for SmartSkinAI."""

import re
from datetime import datetime

from fastapi import HTTPException


# ---------- Allowed values ----------

SKIN_TYPES = (
    "Oily",
    "Dry",
    "Combination",
    "Normal",
    "Sensitive",
    "Not sure",
)

SENSITIVITY_LEVELS = (
    "Sensitive",
    "Not sensitive",
    "Unsure",
)

USER_ROLES = ("user", "admin")

LIST_FIELDS = (
    "concerns",
    "skincare_goals",
    "routine_steps",
    "sensitivities",
    "preferences",
)


# ---------- General helpers ----------

def to_camel(value):
    """Convert snake_case field names to camelCase."""
    parts = value.split("_")
    return parts[0] + "".join(part.capitalize() for part in parts[1:])


def get_field(data, field, default=None):
    """Read either snake_case or camelCase input."""
    if field in data:
        return data[field]

    camel_name = to_camel(field)
    if camel_name in data:
        return data[camel_name]

    return default


def raise_validation_error(field, message):
    """Raise a FastAPI validation error."""
    raise HTTPException(
        status_code=422,
        detail={
            "field": to_camel(field),
            "message": message,
        },
    )


def validate_string(value, field, required=True, minimum=0, maximum=None, strip=True):
    """Validate and normalize a string."""
    if value is None:
        if required:
            raise_validation_error(field, "Field is required")
        return None

    if not isinstance(value, str):
        raise_validation_error(field, "Value must be a string")

    if strip:
        value = value.strip()

    if required and not value.strip():
        raise_validation_error(field, "Field must not be blank")

    if len(value) < minimum:
        raise_validation_error(
            field,
            f"Minimum length is {minimum} characters",
        )

    if maximum is not None and len(value) > maximum:
        raise_validation_error(
            field,
            f"Maximum length is {maximum} characters",
        )

    return value


def validate_email(value):
    """Validate an email address."""
    value = validate_string(value, "email", maximum=254)

    pattern = r"^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$"

    if not re.fullmatch(pattern, value):
        raise_validation_error("email", "Invalid email address")

    return value


def validate_choice(value, field, allowed, required=True):
    """Validate a value against an allowed set."""
    if value is None and not required:
        return None

    if value not in allowed:
        raise_validation_error(
            field,
            f"Value must be one of: {', '.join(allowed)}",
        )

    return value


def validate_new_password(value, field):
    """Validate a password being created. Not stripped; bcrypt only accepts 72 bytes."""
    value = validate_string(value, field, minimum=8, maximum=128, strip=False)

    if len(value.encode("utf-8")) > 72:
        raise_validation_error(field, "Password must be at most 72 bytes")

    return value


def validate_boolean(value, field):
    """Validate a boolean without accepting integers."""
    if not isinstance(value, bool):
        raise_validation_error(field, "Value must be a boolean")

    return value


# ---------- List validation ----------

def clean_list(values, field="list"):
    """Trim, remove blanks and deduplicate while preserving order."""
    if not isinstance(values, list):
        raise_validation_error(field, "Value must be a list")

    if len(values) > 30:
        raise_validation_error(field, "Too many items (maximum 30)")

    seen = set()
    output = []

    for value in values:
        if not isinstance(value, str):
            raise_validation_error(field, "Every item must be a string")

        value = value.strip()

        if len(value) > 80:
            raise_validation_error(
                field,
                "Each item must be at most 80 characters",
            )

        if value and value.lower() not in seen:
            seen.add(value.lower())
            output.append(value)

    return output


# ---------- Request validation ----------

def validate_register(data):
    """Validate registration input."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    name = validate_string(
        get_field(data, "name"),
        "name",
        minimum=1,
        maximum=100,
    )

    email = validate_email(get_field(data, "email"))

    password = validate_new_password(get_field(data, "password"), "password")

    skin_type = validate_choice(
        get_field(data, "skin_type", "Not sure"),
        "skin_type",
        SKIN_TYPES,
    )

    sensitivity_level = validate_choice(
        get_field(data, "sensitivity_level", "Unsure"),
        "sensitivity_level",
        SENSITIVITY_LEVELS,
    )

    return {
        "name": name,
        "email": email,
        "password": password,
        "skin_type": skin_type,
        "sensitivity_level": sensitivity_level,
    }


def validate_login(data):
    """Validate login input."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    return {
        "email": validate_email(get_field(data, "email")),
        "password": validate_string(
            get_field(data, "password"),
            "password",
            minimum=1,
            maximum=128,
            strip=False,
        ),
    }


def validate_password_change(data):
    """Validate password change input."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    return {
        "current_password": validate_string(
            get_field(data, "current_password"),
            "current_password",
            maximum=128,
            strip=False,
        ),
        "new_password": validate_new_password(
            get_field(data, "new_password"),
            "new_password",
        ),
    }


def validate_profile_update(data):
    """Validate only the profile fields supplied by the client."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    output = {}

    string_fields = {
        "name": (1, 100),
        "age_range": (0, 20),
        "bio": (0, 500),
    }

    for field, (minimum, maximum) in string_fields.items():
        key_present = field in data or to_camel(field) in data

        if not key_present:
            continue

        value = get_field(data, field)

        if field == "name" and value is None:
            raise_validation_error(field, "Name cannot be null")

        output[field] = validate_string(
            value,
            field,
            required=False,
            minimum=minimum,
            maximum=maximum,
        )

    for field, allowed in (
        ("skin_type", SKIN_TYPES),
        ("sensitivity_level", SENSITIVITY_LEVELS),
    ):
        key_present = field in data or to_camel(field) in data

        if key_present:
            output[field] = validate_choice(
                get_field(data, field),
                field,
                allowed,
                required=False,
            )

    for field in LIST_FIELDS:
        key_present = field in data or to_camel(field) in data

        if key_present:
            value = get_field(data, field)
            output[field] = [] if value is None else clean_list(value, field)

    if (
        "notifications_enabled" in data
        or "notificationsEnabled" in data
    ):
        output["notifications_enabled"] = validate_boolean(
            get_field(data, "notifications_enabled"),
            "notifications_enabled",
        )

    return output


def validate_onboarding(data):
    """Validate full onboarding submission."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    age_range = validate_string(
        get_field(data, "age_range"),
        "age_range",
        maximum=20,
    )

    skin_type = validate_choice(
        get_field(data, "skin_type"),
        "skin_type",
        SKIN_TYPES,
    )

    sensitivity_level = validate_choice(
        get_field(data, "sensitivity_level", "Unsure"),
        "sensitivity_level",
        SENSITIVITY_LEVELS,
    )

    output = {
        "age_range": age_range,
        "skin_type": skin_type,
        "sensitivity_level": sensitivity_level,
    }

    # The wizard also lets the user correct their name.
    if "name" in data:
        output["name"] = validate_string(
            get_field(data, "name"),
            "name",
            minimum=1,
            maximum=100,
        )

    for field in LIST_FIELDS:
        value = get_field(data, field, [])

        if value is None:
            raise_validation_error(field, "Value cannot be null")

        output[field] = clean_list(value, field)

    return output


def validate_resend_verification(data):
    """Validate email verification resend input."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    return {
        "email": validate_email(get_field(data, "email")),
    }


def validate_forgot_password(data):
    """Validate forgot-password input."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    return {
        "email": validate_email(get_field(data, "email")),
    }


def validate_reset_password(data):
    """Validate reset-password input (token from the email + the new password)."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    return {
        "token": validate_string(
            get_field(data, "token"),
            "token",
            maximum=2000,
        ),
        "new_password": validate_new_password(
            get_field(data, "new_password"),
            "new_password",
        ),
    }


def validate_status(data):
    """Validate account status input."""
    if not isinstance(data, dict):
        raise_validation_error("body", "Request body must be an object")

    return {
        "is_active": validate_boolean(
            get_field(data, "is_active"),
            "is_active",
        ),
    }


# ---------- Response formatting ----------

def format_created_at(value):
    """Convert datetime values into YYYY-MM-DD strings."""
    if isinstance(value, datetime):
        return value.date().isoformat()

    if isinstance(value, str):
        return value[:10]

    return value


def format_user(user):
    """Format a database user record for the React frontend."""
    return {
        "id": user["id"],
        "name": user["name"],
        "email": user["email"],
        "role": user["role"],
        "ageRange": user.get("age_range", ""),
        "bio": user.get("bio"),
        "skinType": user.get("skin_type", "Not sure"),
        "sensitivityLevel": user.get("sensitivity_level"),
        "concerns": user.get("concerns") or [],
        "skincareGoals": user.get("skincare_goals") or [],
        "routineSteps": user.get("routine_steps") or [],
        "sensitivities": user.get("sensitivities") or [],
        "preferences": user.get("preferences") or [],
        "notificationsEnabled": user.get("notifications_enabled", True),
        "onboardingCompleted": user.get("onboarding_completed", False),
        "isActive": user.get("is_active", True),
        "emailVerified": user.get("email_verified", True),
        "createdAt": format_created_at(user.get("created_at")),
    }


def format_token(access_token, user):
    """Format an authentication token response."""
    return {
        "accessToken": access_token,
        "tokenType": "bearer",
        "user": format_user(user),
    }


def format_message(message):
    """Format a simple message response."""
    return {"message": message}


def format_profile_summary(
    completion_percent,
    missing_sections,
    tags,
    focus_areas,
    ingredient_rules,
    ml_features,
):
    """Format profiling summary response."""
    return {
        "completionPercent": completion_percent,
        "missingSections": missing_sections,
        "tags": tags,
        "focusAreas": focus_areas,
        "ingredientRules": ingredient_rules,
        "mlFeatures": ml_features,
    }


def format_register_response(
    message,
    email,
    verification_required,
    access_token=None,
    user=None,
):
    """Format registration response."""
    return {
        "message": message,
        "email": email,
        "verificationRequired": verification_required,
        "accessToken": access_token,
        "tokenType": "bearer",
        "user": format_user(user) if user is not None else None,
    }


def format_user_list(total, items):
    """Format paginated user list response."""
    return {
        "total": total,
        "items": [format_user(user) for user in items],
    }


def format_admin_stats(
    total_users,
    active_users,
    onboarding_completed,
    by_skin_type,
    avg_completion_percent,
):
    """Format admin statistics response."""
    return {
        "totalUsers": total_users,
        "activeUsers": active_users,
        "onboardingCompleted": onboarding_completed,
        "bySkinType": by_skin_type,
        "avgCompletionPercent": avg_completion_percent,
    }
