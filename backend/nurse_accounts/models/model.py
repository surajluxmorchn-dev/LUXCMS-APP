import secrets
import hashlib
from datetime import datetime, timezone, timedelta

from django.contrib.auth.hashers import make_password, check_password


def create_nurse_document(nurse_id, full_name, email, password):
    now = datetime.now(timezone.utc)

    nurse_document = {
        "nurse_id": nurse_id.strip().upper(),
        "full_name": full_name.strip(),
        "email": email.strip().lower(),
        "password": make_password(password),
        "is_active": True,
        "reset_token_hash": None,
        "reset_token_expiry": None,
        "created_at": now,
        "updated_at": now,
    }

    return nurse_document


def verify_nurse_password(entered_password, stored_password):
    return check_password(entered_password, stored_password)


def generate_password_reset_token():
    token = secrets.token_urlsafe(32)

    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    expiry = datetime.now(timezone.utc) + timedelta(minutes=30)

    return token, token_hash, expiry


def hash_reset_token(token):
    return hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()