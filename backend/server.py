"""Start the whole SmartSkinAI backend with one command:   python server.py

Settings are read from a file called .env next to this script (created for you on first run).
Options:  python server.py --port 8001   |   python server.py --no-reload
"""
import argparse
import os
import secrets
import sys
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"


os.chdir(BASE_DIR)
sys.path.insert(0, str(BASE_DIR))


def use_venv_python() -> None:
    """Relaunch this script using the project's virtual environment Python."""
    import subprocess

    venv_dir = BASE_DIR / ".venv"
    venv_python = venv_dir / (
        "Scripts/python.exe" if os.name == "nt" else "bin/python"
    )

    if (
        not venv_python.is_file()
        or Path(sys.prefix).resolve() == venv_dir.resolve()
    ):
        return

    print("[server] Using the Python from .venv")

    process = subprocess.Popen(
        [str(venv_python), str(Path(__file__).resolve()), *sys.argv[1:]]
    )

    while process.poll() is None:
        try:
            process.wait()
        except KeyboardInterrupt:
            continue

    sys.exit(process.returncode)

def _read_text(path: Path) -> str:
    """Read a text file, tolerating the UTF-16/BOM files that Windows tools sometimes create."""
    raw = path.read_bytes()
    if raw.startswith((b"\xff\xfe", b"\xfe\xff")):
        return raw.decode("utf-16")
    return raw.decode("utf-8-sig")


def load_env_file() -> None:
    """Load KEY=VALUE lines from .env into the environment (real environment variables win)."""
    if not ENV_FILE.exists():
        return
    for line in _read_text(ENV_FILE).splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        if line.startswith("export "):
            line = line[len("export "):]
        key, value = line.split("=", 1)
        key, value = key.strip(), value.strip()
        if len(value) >= 2 and value[0] == value[-1] and value[0] in "\"'":
            value = value[1:-1]
        if value != "":  
            os.environ.setdefault(key, value)


def ensure_secret_key() -> None:
    """Create a permanent secret key on first run so logins survive restarts."""
    if os.environ.get("SMARTSKIN_SECRET_KEY"):
        return
    key = secrets.token_urlsafe(48)
    existing = _read_text(ENV_FILE) if ENV_FILE.exists() else ""
    if existing and not existing.endswith("\n"):
        existing += "\n"
    
    ENV_FILE.write_text(
        existing
        + "# Generated automatically on first run. Keep it secret; changing it logs everyone out.\n"
        + f"SMARTSKIN_SECRET_KEY={key}\n",
        encoding="utf-8",
    )
    os.environ["SMARTSKIN_SECRET_KEY"] = key
    print(f"[server] Created a secret key in {ENV_FILE.name}")


def check_packages() -> None:
    missing = []
    for module in ("fastapi", "uvicorn", "sqlalchemy", "pydantic", "jwt", "bcrypt", "email_validator"):
        try:
            __import__(module)
        except ImportError:
            missing.append(module)
    if missing:
        print(f"[server] Missing packages: {', '.join(missing)}")
        print("[server] Install them with:  python -m pip install -r requirements.txt")
        sys.exit(1)
    if os.environ.get("SMARTSKIN_DATABASE_URL", "").startswith("mysql"):
        try:
            __import__("pymysql")
        except ImportError:
            print("[server] MySQL is selected but the driver is missing.")
            print("[server] Install it with:  python -m pip install pymysql cryptography")
            sys.exit(1)
    if "+pg8000" in os.environ.get("SMARTSKIN_DATABASE_URL", ""):
        try:
            __import__("pg8000")
        except ImportError:
            print("[server] PostgreSQL is selected but the driver is missing.")
            print("[server] Install it with:  python -m pip install pg8000")
            sys.exit(1)


def check_database() -> None:
    """Try the database once so a wrong setting gives a short message instead of a long error."""
    from sqlalchemy import text

    from app.database import engine

    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception as exc:
        first_line = str(getattr(exc, "orig", exc)).splitlines()[0]
        print("[server] Cannot connect to the database.")
        print(f"[server] Reason: {first_line}")
        if os.environ.get("SMARTSKIN_DATABASE_URL", "").startswith("mysql"):
            print("[server] Check that: (1) the MySQL80 service is Running (Windows > Services),")
            print("[server]             (2) the user and password in SMARTSKIN_DATABASE_URL are correct,")
            print("[server]             (3) the database exists:  CREATE DATABASE smartskin;")
            print("[server] To use SQLite instead, put a # in front of the SMARTSKIN_DATABASE_URL line in .env")
        sys.exit(1)
    finally:
        engine.dispose()


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the SmartSkinAI backend")
    parser.add_argument("--host", default=os.environ.get("SMARTSKIN_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("SMARTSKIN_PORT", "8000")))
    parser.add_argument("--no-reload", action="store_true", help="do not restart when code changes")
    args = parser.parse_args()

    check_packages()

    db_url = os.environ.get("SMARTSKIN_DATABASE_URL", "sqlite:///./smartskin.db")
    db_label = "MySQL" if db_url.startswith("mysql") else "PostgreSQL" if db_url.startswith("postgres") else "SQLite (smartskin.db)"
    print(f"[server] Database: {db_label}")
    if not os.environ.get("SMARTSKIN_ADMIN_PASSWORD"):
        print("[server] Note: SMARTSKIN_ADMIN_PASSWORD is not set, so no admin account will be created.")
    if not os.environ.get("SMARTSKIN_SMTP_HOST"):
        print("[server] Note: email is not set up, so verification links will be printed here instead of emailed.")
    print(f"[server] API docs: http://{args.host}:{args.port}/docs\n")

    check_database()

    import uvicorn

    uvicorn.run("app.main:app", host=args.host, port=args.port, reload=not args.no_reload)


if __name__ == "__main__":
    use_venv_python()
    load_env_file()
    ensure_secret_key()
    main()