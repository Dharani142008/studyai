import re

from flask import Blueprint, current_app, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash

bp = Blueprint("auth", __name__, url_prefix="/api/auth")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")

DEFAULT_PROFILE = {
    "examLabel": "",
    "examDate": "",
    "streakDays": 0,
    "xp": 0,
    "level": 1,
    "weeklyGoalMinutes": 300,
    "weeklyMinutesDone": 0,
}


def _public(user):
    return {k: v for k, v in user.items() if k != "passwordHash"}


@bp.post("/signup")
def signup():
    store = current_app.store
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""
    name = (body.get("name") or "").strip() or email.split("@")[0]

    if not EMAIL_RE.match(email):
        return jsonify({"error": "invalid_email"}), 400
    if len(password) < 6:
        return jsonify({"error": "weak_password"}), 400
    if store.get("users", email):
        return jsonify({"error": "email_in_use"}), 409

    user = store.create(
        "users",
        {
            "email": email,
            "name": name,
            "passwordHash": generate_password_hash(password),
            **DEFAULT_PROFILE,
        },
        doc_id=email,
    )
    session["user_email"] = email
    return jsonify({"user": _public(user)}), 201


@bp.post("/login")
def login():
    store = current_app.store
    body = request.get_json(silent=True) or {}
    email = (body.get("email") or "").strip().lower()
    password = body.get("password") or ""

    user = store.get("users", email)
    if not user or not check_password_hash(user["passwordHash"], password):
        return jsonify({"error": "invalid_credentials"}), 401

    session["user_email"] = email
    return jsonify({"user": _public(user)})


@bp.post("/logout")
def logout():
    session.pop("user_email", None)
    return jsonify({"ok": True})
