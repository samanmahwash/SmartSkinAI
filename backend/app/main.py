"""SmartSkinAI backend: user accounts and skin-profile service.

Run:  uvicorn app.main:app --reload --port 8000
Docs: http://localhost:8000/docs
"""
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import inspect, text

from .config import settings
from .crud import admin_exists, create_user
from .database import SessionLocal, engine, metadata
from .models import users  # noqa: F401  (importing registers the table on `metadata`)
from .routers import admin, auth, face_validation, profile
from .model_service import load_model
from .security import hash_password


def ensure_columns() -> None:
    """Adds columns that older databases do not have yet (create_all never alters existing tables).
    Accounts that already exist are marked as verified so nobody gets locked out."""
    insp = inspect(engine)
    if "users" not in insp.get_table_names():
        return
    cols = {c["name"] for c in insp.get_columns("users")}
    if "email_verified" not in cols:
        with engine.begin() as conn:
            conn.execute(text("ALTER TABLE users ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT TRUE"))


def seed_admin() -> None:
    """Create the admin account from env vars if no admin exists yet."""
    if not settings["admin_password"]:
        return
    with SessionLocal() as db:
        if admin_exists(db):
            return
        create_user(
            db,
            {
                "name": "System Administrator",
                "email": settings["admin_email"].lower(),
                "password_hash": hash_password(settings["admin_password"]),
                "role": "admin",
                "email_verified": True,
                "skin_type": "Normal",
                "sensitivity_level": "Not sensitive",
                "age_range": "26-35",
                "concerns": [],
                "skincare_goals": [],
                "routine_steps": [],
                "sensitivities": [],
                "preferences": [],
                "onboarding_completed": True,
            },
        )


@asynccontextmanager
async def lifespan(_: FastAPI):
    print(
        f"[STARTUP] database: {engine.url.render_as_string(hide_password=True)} | "
        f"email verification required: {settings['require_email_verification']} | "
        f"SMTP host: {settings['smtp_host'] or '(not set - links are printed here)'}",
        flush=True,
    )
    metadata.create_all(engine)
    ensure_columns()
    seed_admin()

    load_model()

    yield


app = FastAPI(title="SmartSkinAI API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings["cors_origins"],
    allow_methods=["*"],
    allow_headers=["*"],
)

api = APIRouter(prefix="/api")
api.include_router(auth.router)
api.include_router(profile.router)
api.include_router(admin.router)
api.include_router(face_validation.router)
app.include_router(api)


@app.get("/health", tags=["meta"])
def health():
    return {"status": "ok"}