from datetime import date

from flask import Blueprint, current_app, jsonify, request

from app.auth_utils import login_required
from app.services import schedule_service

bp = Blueprint("schedule", __name__, url_prefix="/api/schedule")


@bp.get("")
@login_required
def get_schedule():
    store = current_app.store
    days = sorted(store.list("schedule"), key=lambda d: d["date"])
    return jsonify({"days": days})


@bp.post("/regenerate")
@login_required
def regenerate_schedule():
    store = current_app.store
    materials = store.list("materials")
    flashcards_by_material = {m["id"]: store.get("flashcards", m["id"]) or [] for m in materials}

    new_days = schedule_service.build_schedule(materials, flashcards_by_material, date.today())
    for day in new_days:
        store.update("schedule", day["date"], day)

    return jsonify({"days": new_days})


@bp.patch("/<day_date>/<task_id>")
@login_required
def toggle_task(day_date, task_id):
    store = current_app.store
    done = bool((request.get_json(silent=True) or {}).get("done", True))

    day = store.get("schedule", day_date)
    if not day:
        return jsonify({"error": "not_found"}), 404

    day["tasks"] = [{**t, "done": done} if t["id"] == task_id else t for t in day["tasks"]]
    store.update("schedule", day_date, day)
    return jsonify({"day": day})
