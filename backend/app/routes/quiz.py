import uuid
from collections import Counter
from datetime import date

from flask import Blueprint, current_app, jsonify, request

from app.auth_utils import login_required
from app.services import analytics_service

bp = Blueprint("quiz", __name__, url_prefix="/api/quiz")


@bp.get("/<material_id>")
@login_required
def get_quiz(material_id):
    store = current_app.store
    questions = store.get("quiz_bank", material_id) or []
    return jsonify({"materialId": material_id, "questions": questions})


@bp.post("/<material_id>/attempts")
@login_required
def submit_attempt(material_id):
    store = current_app.store
    body = request.get_json(silent=True) or {}
    submitted = body.get("answers", {})

    questions = store.get("quiz_bank", material_id) or []
    if not questions:
        return jsonify({"error": "no_questions_for_material"}), 404

    graded, score, total = analytics_service.grade_answers(questions, submitted)
    analytics_service.update_topic_stats(store, graded)

    missed_counts = Counter(g["topic"] for g in graded if not g["correct"])
    weak_topics = [{"topic": t, "missed": c} for t, c in sorted(missed_counts.items())]
    material = store.get("materials", material_id)

    attempt = store.create(
        "quiz_attempts",
        {
            "date": date.today().isoformat(),
            "materialId": material_id,
            "materialTitle": material["title"] if material else material_id,
            "score": score,
            "total": total,
            "weakTopics": weak_topics,
        },
        doc_id=f"a-{uuid.uuid4().hex[:8]}",
    )

    return jsonify({"attempt": attempt, "graded": graded})
