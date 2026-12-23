from flask import Blueprint, current_app, jsonify, request, session

from app.auth_utils import login_required

bp = Blueprint("misc", __name__, url_prefix="/api")


@bp.get("/health")
def health():
    return jsonify(
        {
            "status": "ok",
            "groqConfigured": current_app.ai_service.is_live,
            "firebaseConfigured": current_app.config.get("HAS_FIREBASE", False),
        }
    )


@bp.get("/subjects")
@login_required
def subjects():
    store = current_app.store
    return jsonify({"subjects": store.list("subjects")})


@bp.post("/subjects")
@login_required
def create_subject():
    store = current_app.store
    body = request.get_json(silent=True) or {}
    name = (body.get("name") or "").strip()
    color = (body.get("color") or "").strip().lower()

    if not name:
        return jsonify({"error": "name_required"}), 400
    if color not in {"brand", "sun", "mint", "coral"}:
        return jsonify({"error": "invalid_color"}), 400

    slug = "".join(c if c.isalnum() else "-" for c in name.lower()).strip("-") or "subject"
    doc_id = slug
    suffix = 1
    while store.get("subjects", doc_id):
        suffix += 1
        doc_id = f"{slug}-{suffix}"

    subject = store.create("subjects", {"name": name, "color": color}, doc_id=doc_id)
    return jsonify({"subject": subject}), 201


@bp.get("/me")
@login_required
def me():
    store = current_app.store
    user = store.get("users", session["user_email"])
    return jsonify({"user": {k: v for k, v in user.items() if k != "passwordHash"}})


@bp.patch("/me")
@login_required
def update_me():
    store = current_app.store
    body = request.get_json(silent=True) or {}
    patch = {k: v for k, v in body.items() if k in {"examLabel", "examDate"}}
    user = store.update("users", session["user_email"], patch)
    return jsonify({"user": {k: v for k, v in user.items() if k != "passwordHash"}})
