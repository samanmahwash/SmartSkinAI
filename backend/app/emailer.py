"""Sends the verification and password-reset emails. Uses Python's built-in smtplib (nothing extra to install).

If SMARTSKIN_SMTP_HOST is not set, the link is printed in the backend terminal instead,
so you can still test everything without an email account.
"""
import html
import logging
import smtplib
import ssl
from email.message import EmailMessage

from .config import settings

log = logging.getLogger("smartskin.email")


def _build_message(to_email: str, subject: str, text: str, html_body: str) -> EmailMessage:
    msg = EmailMessage()
    msg["Subject"] = subject
    msg["From"] = settings["mail_from"] or settings["smtp_user"]
    msg["To"] = to_email
    msg.set_content(text)
    msg.add_alternative(html_body, subtype="html")
    return msg


def _deliver(msg: EmailMessage, to_email: str, kind: str) -> bool:
    """Send the message over SMTP. Returns True if sent, False if it failed (the reason is printed)."""
    print(f"[EMAIL] Sending {kind} email to {to_email} via {settings['smtp_host']}:{settings['smtp_port']} ...", flush=True)
    try:
        if settings["smtp_port"] == 465:
            with smtplib.SMTP_SSL(settings["smtp_host"], settings["smtp_port"], timeout=20, context=ssl.create_default_context()) as s:
                if settings["smtp_user"]:
                    s.login(settings["smtp_user"], settings["smtp_password"])
                s.send_message(msg)
        else:
            with smtplib.SMTP(settings["smtp_host"], settings["smtp_port"], timeout=20) as s:
                s.starttls(context=ssl.create_default_context())
                if settings["smtp_user"]:
                    s.login(settings["smtp_user"], settings["smtp_password"])
                s.send_message(msg)
        print(f"[EMAIL] Sent OK to {to_email}. If it is not in the inbox, check Spam.", flush=True)
        return True
    except Exception as exc:
        # Never break the request because the mail server is down; the user can ask for a resend.
        print(f"[EMAIL] FAILED to send to {to_email}: {type(exc).__name__}: {exc}", flush=True)
        log.exception("Could not send %s email to %s", kind, to_email)
        return False


def send_verification_email(to_email: str, name: str, link: str) -> bool:
    """Send the verification link. Returns True if sent (or printed in dev mode), False if sending failed."""
    if not settings["smtp_host"]:
        print(f"\n[DEV] SMTP is not configured. Verification link for {to_email}:\n{link}\n", flush=True)
        return True

    hours = settings["verify_expire_hours"]
    text = (
        f"Hi {name},\n\n"
        f"Please confirm your email address by opening this link (valid for {hours} hours):\n\n"
        f"{link}\n\n"
        "If you did not create a SmartSkinAI account, you can ignore this email.\n"
    )
    safe_name = html.escape(name)
    html_body = f"""<div style="font-family:Arial,sans-serif;max-width:480px">
<h2>Verify your email</h2>
<p>Hi {safe_name},</p>
<p>Please confirm your email address to finish setting up your SmartSkinAI account.</p>
<p><a href="{link}" style="background:#0d9488;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">Verify email</a></p>
<p style="color:#555;font-size:13px">This link is valid for {hours} hours. If the button does not work, copy this address into your browser:<br>{link}</p>
<p style="color:#555;font-size:13px">If you did not create an account, ignore this email.</p>
</div>"""
    msg = _build_message(to_email, "Verify your SmartSkinAI email", text, html_body)
    return _deliver(msg, to_email, "verification")


def send_password_reset_email(to_email: str, name: str, link: str) -> bool:
    """Send the password-reset link. Returns True if sent (or printed in dev mode), False if sending failed."""
    if not settings["smtp_host"]:
        print(f"\n[DEV] SMTP is not configured. Password reset link for {to_email}:\n{link}\n", flush=True)
        return True

    minutes = settings["reset_expire_minutes"]
    text = (
        f"Hi {name},\n\n"
        f"We received a request to reset your SmartSkinAI password. Open this link to choose a new one (valid for {minutes} minutes):\n\n"
        f"{link}\n\n"
        "If you did not ask for this, you can ignore this email. Your password will not change.\n"
    )
    safe_name = html.escape(name)
    html_body = f"""<div style="font-family:Arial,sans-serif;max-width:480px">
<h2>Reset your password</h2>
<p>Hi {safe_name},</p>
<p>We received a request to reset your SmartSkinAI password.</p>
<p><a href="{link}" style="background:#0d9488;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">Choose a new password</a></p>
<p style="color:#555;font-size:13px">This link is valid for {minutes} minutes and works once. If the button does not work, copy this address into your browser:<br>{link}</p>
<p style="color:#555;font-size:13px">If you did not ask for this, ignore this email. Your password will not change.</p>
</div>"""
    msg = _build_message(to_email, "Reset your SmartSkinAI password", text, html_body)
    return _deliver(msg, to_email, "password reset")


if __name__ == "__main__":
    # Quick self-test of your email settings. From the backend folder run:
    #     python -m app.emailer your.address@gmail.com
    import sys

    if len(sys.argv) != 2:
        print("Usage: python -m app.emailer your.address@gmail.com")
        sys.exit(1)
    print(f"SMTP host: {settings['smtp_host'] or '(not set)'}  port: {settings['smtp_port']}  user: {settings['smtp_user'] or '(not set)'}")
    ok = send_verification_email(sys.argv[1], "Test", f"{settings['public_url']}/api/auth/verify-email?token=TEST-ONLY")
    print("Result:", "sent" if ok else "FAILED (see the [EMAIL] FAILED line above for the reason)")
    sys.exit(0 if ok else 1)
