from plone.formblock.utils.throttle import Throttle
from plone.keyring.interfaces import IKeyManager
from zope.component import getUtility

import base64
import hashlib
import hmac
import json
import pyotp
import time


EMAIL_OTP_LIFETIME = 5 * 60

# pyotp refuses long steps, so a code is checked against each step of its lifetime.
EMAIL_OTP_STEP = 30

failed_attempts = Throttle(limit=10, period=2 * EMAIL_OTP_LIFETIME)


def _get_key(uid: str, email: str) -> str:
    """Return an unambiguous key for a form and an email address."""
    return json.dumps([uid, email.lower()])


def _get_totp(uid: str, email: str) -> pyotp.TOTP:
    """Return the code generator for a form and an email address."""
    secret = getUtility(IKeyManager).secret()
    digest = hmac.new(
        secret.encode(), _get_key(uid, email).encode(), hashlib.sha256
    ).digest()
    return pyotp.TOTP(base64.b32encode(digest).decode(), interval=EMAIL_OTP_STEP)


def _is_current(totp: pyotp.TOTP, token: str) -> bool:
    """Check if a code was generated within its lifetime."""
    now = int(time.time())
    return any(
        hmac.compare_digest(totp.at(now - age).encode(), token.encode(errors="replace"))
        for age in range(0, EMAIL_OTP_LIFETIME + 1, EMAIL_OTP_STEP)
    )


def generate_email_token(uid: str = "", email: str = "") -> str:
    """Generates the email verification token"""
    return _get_totp(uid, email).now()


def validate_email_token(uid: str = "", email: str = "", token: str = "") -> bool:
    """Check the email verification token.

    After too many failed attempts, every token is refused for a while.
    """
    key = _get_key(uid, email)
    if not token or failed_attempts.is_exhausted(key):
        return False
    if _is_current(_get_totp(uid, email), str(token)):
        return True
    failed_attempts.hit(key)
    return False
