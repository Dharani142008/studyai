from flask import Blueprint, current_app, jsonify

from app.auth_utils import login_required
from app.services import analytics_service

bp = Blueprint("analytics", __name__, url_prefix="/api/analytics")

_WEEKDAY_ORDER = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]


@bp.get("")
@login_required
def get_analytics():
    store = current_app.store
    attempts = sorted(store.list("quiz_attempts"), key=lambda a: a["date"])
    study_minutes = sorted(
        store.list("study_minutes"),
        key=lambda d: _WEEKDAY_ORDER.index(d["day"]) if d["day"] in _WEEKDAY_ORDER else 99,
    )

    return jsonify(
        {
            "scoreTrend": analytics_service.score_trend(store),
            "topicMastery": analytics_service.topic_mastery(store),
            "weakTopics": analytics_service.weak_topics(store),
            "quizAttempts": list(reversed(attempts)),
            "studyMinutesByDay": [{"day": d["day"], "minutes": d["minutes"]} for d in study_minutes],
        }
    )
