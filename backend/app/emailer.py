"""Sends the verification email. Uses Python's built-in smtplib (nothing extra to install).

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


def send_verification_email(to_email: str, name: str, link: str) -> None:
    if not settings["smtp_host"]:
        print(f"\n[DEV] SMTP is not configured. Verification link for {to_email}:\n{link}\n", flush=True)
        return

    hours = settings["verify_expire_hours"]
    msg = EmailMessage()
    msg["Subject"] = "Verify your SmartSkinAI email"
    msg["From"] = settings["mail_from"] or settings["smtp_user"]
    msg["To"] = to_email
    msg.set_content(
        f"Hi {name},\n\n"
        f"Please confirm your email address by opening this link (valid for {hours} hours):\n\n"
        f"{link}\n\n"
        "If you did not create a SmartSkinAI account, you can ignore this email.\n"
    )
    safe_name = html.escape(name)
    msg.add_alternative(
        f"""<div style="font-family:Arial,sans-serif;max-width:480px">
<h2>Verify your email</h2>
<p>Hi {safe_name},</p>
<p>Please confirm your email address to finish setting up your SmartSkinAI account.</p>
<p><a href="{link}" style="background:#0d9488;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;display:inline-block">Verify email</a></p>
<p style="color:#555;font-size:13px">This link is valid for {hours} hours. If the button does not work, copy this address into your browser:<br>{link}</p>
<p style="color:#555;font-size:13px">If you did not create an account, ignore this email.</p>
</div>""",
        subtype="html",
    )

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
    except Exception:
        # Never break registration because the mail server is down; the user can request a resend.
        log.exception("Could not send verification email to %s", to_email)
