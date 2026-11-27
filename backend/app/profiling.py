"""User profiling logic: completion score, tags, ingredient rules, and ML features.

Pure functions that take a User row, so they are easy to test and to reuse from the
suitability (CatBoost) service later.
"""
import re

from .models import User

NO_CONCERN = "No major concern"

# Free-text avoid/preference options from the onboarding wizard -> INCI-name keywords.
# Keywords are matched (lower-case substring) against normalised ingredient names.
SENSITIVITY_KEYWORDS: dict[str, list[str]] = {
    "artificial fragrance": ["fragrance", "parfum"],
    "high alcohol denat": ["alcohol denat", "denatured alcohol", "sd alcohol"],
    "essential oils": ["essential oil", "lavandula", "mentha piperita", "melaleuca", "citrus", "limonene", "linalool"],
    "sodium lauryl sulfate (sls)": ["sodium lauryl sulfate"],
    "coconut oil": ["cocos nucifera", "coconut"],
    "chemical sunscreen actives": ["avobenzone", "oxybenzone", "octinoxate", "octocrylene", "homosalate"],
}
PREFERENCE_KEYWORDS: dict[str, list[str]] = {
    "fragrance-free": ["fragrance", "parfum"],
    "alcohol-free": ["alcohol denat", "denatured alcohol", "sd alcohol"],
    "essential oil-free": ["essential oil", "lavandula", "mentha piperita", "melaleuca"],
    "sulfate-free": ["sulfate"],
}

GOAL_FOCUS = {
    "deep hydration": "Hydration",
    "excess oil control": "Oil balance",
    "blemish & acne care": "Blemish care",
    "even-looking tone": "Tone evenness",
    "skin barrier repair": "Barrier support",
    "calming redness": "Redness calming",
    "pore refinement": "Pore care",
}


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


def _has(values: list[str], *needles: str) -> bool:
    low = [v.lower() for v in values]
    return any(n.lower() in item for n in needles for item in low)


def completion_percent(u: User) -> int:
    """Profile completion 0-100. Mirrors calculateProfileCompletion() in the React app."""
    score = 0
    if u.name and u.name.strip():
        score += 10
    if u.age_range and u.age_range.strip():
        score += 10

    if u.skin_type and u.skin_type != "Not sure":
        score += 20
    elif u.skin_type == "Not sure":
        score += 10
    if u.sensitivity_level:
        score += 10

    concerns = u.concerns or []
    if concerns and NO_CONCERN not in concerns:
        score += 20
    elif NO_CONCERN in concerns:
        score += 15

    if u.skincare_goals:
        score += 15
    if u.routine_steps or u.sensitivities or u.preferences:
        score += 15
    return min(100, score)


def missing_sections(u: User) -> list[str]:
    missing = []
    if not (u.age_range or "").strip():
        missing.append("Age range")
    if not u.skin_type or u.skin_type == "Not sure":
        missing.append("Skin type")
    if not u.sensitivity_level:
        missing.append("Sensitivity level")
    if not u.concerns:
        missing.append("Skin concerns")
    if not u.skincare_goals:
        missing.append("Skincare goals")
    if not (u.routine_steps or u.sensitivities or u.preferences):
        missing.append("Routine or product preferences")
    return missing


def derive_tags(u: User) -> list[str]:
    concerns, tags = u.concerns or [], []
    if u.skin_type in ("Oily", "Combination") or _has(concerns, "oiliness"):
        tags.append("oil-prone")
    if u.skin_type == "Dry" or _has(concerns, "dryness"):
        tags.append("dry-prone")
    if u.skin_type == "Sensitive" or u.sensitivity_level == "Sensitive":
        tags.append("sensitive-skin")
    if _has(concerns, "acne", "blackhead"):
        tags.append("acne-prone")
    if _has(concerns, "redness"):
        tags.append("redness-prone")
    if _has(concerns, "dark spots", "pigmentation"):
        tags.append("pigmentation-focus")
    if _has(u.sensitivities or [], "fragrance") or _has(u.preferences or [], "fragrance-free"):
        tags.append("fragrance-averse")
    steps = len(u.routine_steps or [])
    if steps >= 5:
        tags.append("full-routine")
    elif 0 < steps <= 2:
        tags.append("minimal-routine")
    return tags


def focus_areas(u: User) -> list[str]:
    out = []
    for g in u.skincare_goals or []:
        label = GOAL_FOCUS.get(g.lower())
        if label and label not in out:
            out.append(label)
    return out


def ingredient_rules(u: User) -> dict:
    """Rules the product-suitability step can apply. Thresholds follow the frontend's logic:
    comedogenic >= 4 flags oily/combination skin, irritancy >= 3 flags dry/sensitive skin."""
    tags = derive_tags(u)
    avoid: list[str] = []
    for s in u.sensitivities or []:
        avoid.extend(SENSITIVITY_KEYWORDS.get(s.lower(), [s.lower()]))  # custom text -> used as keyword
    lifestyle: list[str] = []
    non_comedogenic_pref = False
    for p in u.preferences or []:
        key = p.lower()
        if key in PREFERENCE_KEYWORDS:
            avoid.extend(PREFERENCE_KEYWORDS[key])
        elif key == "non-comedogenic":
            non_comedogenic_pref = True
        else:
            lifestyle.append(p)

    comedogenic = None
    if "oil-prone" in tags:
        comedogenic = 4
    if "acne-prone" in tags or non_comedogenic_pref:
        comedogenic = 3

    irritancy = None
    if "dry-prone" in tags or "sensitive-skin" in tags:
        irritancy = 3
    if u.sensitivity_level == "Sensitive" or "redness-prone" in tags:
        irritancy = 2

    return {
        "avoidKeywords": sorted(set(avoid)),
        "comedogenicFlagAt": comedogenic,
        "irritancyFlagAt": irritancy,
        "lifestylePreferences": lifestyle,
    }


def ml_features(u: User) -> dict:
    """Flat feature dict (categoricals + counts + multi-hot flags) for the CatBoost
    suitability model. Keys are stable so a trained model can rely on them."""
    f: dict = {
        "skin_type": u.skin_type or "Not sure",
        "sensitivity_level": u.sensitivity_level or "Unsure",
        "age_range": u.age_range or "unknown",
        "n_concerns": len([c for c in (u.concerns or []) if c != NO_CONCERN]),
        "n_goals": len(u.skincare_goals or []),
        "n_routine_steps": len(u.routine_steps or []),
        "n_sensitivities": len(u.sensitivities or []),
        "completion_percent": completion_percent(u),
    }
    for c in u.concerns or []:
        f[f"concern_{_slug(c)}"] = 1
    for g in u.skincare_goals or []:
        f[f"goal_{_slug(g)}"] = 1
    for s in u.sensitivities or []:
        f[f"avoid_{_slug(s)}"] = 1
    return f


def build_summary(u: User) -> dict:
    return {
        "completion_percent": completion_percent(u),
        "missing_sections": missing_sections(u),
        "tags": derive_tags(u),
        "focus_areas": focus_areas(u),
        "ingredient_rules": ingredient_rules(u),
        "ml_features": ml_features(u),
    }
