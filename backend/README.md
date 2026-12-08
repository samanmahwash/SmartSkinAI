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
copy .env.example .env        # then edit .env (database, admin password, email)
python server.py
```

`server.py` reads `.env`, checks the database connection and starts the API.
When it starts you should see a line like
`[STARTUP] database: postgresql+pg8000://... | email verification required: True | SMTP host: smtp.gmail.com`.
If the database shown is not the one you expect, `.env` is not being read.

Linux/macOS: `source .venv/bin/activate`, then the same commands.
Interactive docs: http://localhost:8000/docs . Tests: `python -m pytest -q` (they use a temporary SQLite database).
The frontend (`cd frontend && npm install && npm run dev`) talks to `http://localhost:8000/api`.

## Endpoints (all under `/api`)

| Method | Path | Auth | Purpose |
|---|---|---|---|
| POST | /auth/register | - | With verification on: emails a link, **no account yet** (`verificationRequired: true`). Off: creates the account, returns `{accessToken, user}` |
| POST | /auth/login | - | Returns `{accessToken, user}`; refused (403) until the email link has been opened |
| GET | /auth/verify-email?token=... | - | The link inside the verification email; **creates the account**, then redirects to the website login page |
| POST | /auth/resend-verification | - | `{email}`; sends a new link for an unconfirmed sign-up |
| POST | /auth/forgot-password | - | `{email}`; emails a reset link (same answer whether or not the email exists) |
| POST | /auth/reset-password | - | `{token, newPassword}`; the link works once and is valid 60 minutes |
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

With `SMARTSKIN_REQUIRE_EMAIL_VERIFICATION=true`, registering does **not** create an account. The details are held in the
`pending_registrations` table and a link (valid 24 h) is emailed immediately. The account is created in `users` only when the
link is opened; until then login is refused (and a fresh link is sent). If the email cannot be sent, registration fails with
502 and nothing is stored. Unconfirmed sign-ups are deleted after 7 days.

Set `SMARTSKIN_SMTP_*` (see `.env.example`) to send real emails (Gmail needs an App Password). With no SMTP host set, the
links are printed in the backend terminal. Every send prints `[EMAIL] Sent OK` or `[EMAIL] FAILED ...` there too.
Set `SMARTSKIN_REQUIRE_EMAIL_VERIFICATION=false` to create accounts immediately with no email check.
After editing `.env`, restart the server (`--reload` does not watch `.env`).

## Password reset

"Forgot password?" on the login page calls `/auth/forgot-password`, which emails a link to
`<SMARTSKIN_FRONTEND_URL>/reset-password?token=...`. That page calls `/auth/reset-password`. The token is signed, expires
after `SMARTSKIN_RESET_EXPIRE_MINUTES` (default 60) and stops working as soon as the password changes.

## Notes

- Passwords are hashed with bcrypt; tokens are signed JWTs (HS256).
- Admin is **seeded from env vars** (`SMARTSKIN_ADMIN_EMAIL`, `SMARTSKIN_ADMIN_PASSWORD`). Registration always creates role `user`, so nobody can claim admin by registering a particular email.
- SQLite by default; set `SMARTSKIN_DATABASE_URL` for PostgreSQL (`postgresql+pg8000://user:password@localhost:5432/dbname`).
  Tables are created automatically on first start.
- Not included yet: login rate limiting, refresh tokens, DB migrations (Alembic).
