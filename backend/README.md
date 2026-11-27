# SmartSkinAI Backend (FastAPI)

User accounts + skin-profile service for the SmartSkinAI React app. Matches the
`UserProfile` type in `src/types/index.ts` (camelCase JSON) and the
`http://localhost:8000/api` base URL already set in `src/services/api.ts`.

## Run (Windows PowerShell)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt

$env:SMARTSKIN_SECRET_KEY = "put-a-long-random-string-here"
$env:SMARTSKIN_ADMIN_PASSWORD = "ChooseAnAdminPassword1"
uvicorn app.main:app --reload --port 8000
```

Linux/macOS: use `export VAR=...` and `source .venv/bin/activate`.
Interactive docs: http://localhost:8000/docs . Tests: `python -m pytest -q`.

## Endpoints (all under `/api`)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /auth/register | - | Create account, returns `{accessToken, user}` |
| POST | /auth/login | - | Returns `{accessToken, user}`; refused (403) until the email is verified |
| GET | /auth/verify-email?token=... | - | The link inside the verification email |
| POST | /auth/resend-verification | - | `{email}`; sends a new link if the account is unverified |
| GET | /auth/me | user | Current user |
| POST | /auth/change-password | user | `{currentPassword, newPassword}` |
| GET | /profile | user | Full profile |
| PATCH | /profile | user | Partial update (only sent fields change) |
| POST | /profile/onboarding | user | Save whole wizard, sets `onboardingCompleted` |
| GET | /profile/summary | user | Completion %, missing sections, tags, focus areas, ingredient rules, ML features |
| DELETE | /profile | user | Delete own account |
| GET | /admin/users | admin | List/search users (`q`, `role`, `skip`, `limit`) |
| GET | /admin/users/{id} | admin | One user |
| PATCH | /admin/users/{id}/status | admin | `{isActive}` activate/deactivate |
| GET | /admin/stats | admin | Totals, skin-type counts, avg completion |

Send the token as `Authorization: Bearer <accessToken>`.

## Profiling logic (`app/profiling.py`)

- **completion_percent**: same scoring as `calculateProfileCompletion()` in the frontend.
- **tags**: `oil-prone`, `dry-prone`, `sensitive-skin`, `acne-prone`, `redness-prone`, `pigmentation-focus`, `fragrance-averse`, `minimal-routine`, `full-routine`.
- **ingredient_rules**: `avoidKeywords` (INCI keywords from the user's avoid list and "-free" preferences), `comedogenicFlagAt`, `irritancyFlagAt`. Use these with the normalised INCI names from the BiLSTM-CRF step.
- **ml_features**: flat feature dict (categoricals, counts, multi-hot flags) intended as the user-side input to the CatBoost suitability model.

## Email verification

Registering sends a link (valid 24 h) to the user's email. Until it is opened, logging in again is refused.
Set `SMARTSKIN_SMTP_*` (see `.env.example`) to send real emails. With no SMTP host set, the link is printed in
the backend terminal. Existing accounts are marked as verified automatically on first start.
Set `SMARTSKIN_REQUIRE_EMAIL_VERIFICATION=false` to turn the login check off.

## Notes

- Passwords are hashed with bcrypt; tokens are signed JWTs (HS256).
- Admin is **seeded from env vars** (`SMARTSKIN_ADMIN_EMAIL`, `SMARTSKIN_ADMIN_PASSWORD`). Registration always creates role `user`, so nobody can claim admin by registering a particular email.
- SQLite by default; set `SMARTSKIN_DATABASE_URL` for PostgreSQL.
- Not included yet: rate limiting, password reset, refresh tokens, DB migrations (Alembic).
