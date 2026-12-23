import os
import threading
import uuid
from datetime import date

from flask import Blueprint, current_app, jsonify, request

from app.auth_utils import login_required
from app.services import document_service

bp = Blueprint("materials", __name__, url_prefix="/api/materials")

ALLOWED_EXTENSIONS = {"pdf", "docx", "pptx"}


@bp.get("")
@login_required
def list_materials():
    store = current_app.store
    subject_id = request.args.get("subject")
    materials = store.list("materials")
    if subject_id:
        materials = [m for m in materials if m.get("subjectId") == subject_id]
    return jsonify({"materials": materials, "subjects": store.list("subjects")})


@bp.get("/<material_id>")
@login_required
def get_material(material_id):
    store = current_app.store
    material = store.get("materials", material_id)
    if not material:
        return jsonify({"error": "not_found"}), 404
    summary = store.get("summaries", material_id)
    return jsonify({"material": material, "summary": summary})


@bp.delete("/<material_id>")
@login_required
def delete_material(material_id):
    store = current_app.store
    if not store.get("materials", material_id):
        return jsonify({"error": "not_found"}), 404
    store.delete("materials", material_id)
    store.delete("summaries", material_id)
    store.delete("flashcards", material_id)
    store.delete("quiz_bank", material_id)
    return jsonify({"ok": True})


@bp.post("/upload")
@login_required
def upload_material():
    store = current_app.store
    ai = current_app.ai_service
    subjects = store.list("subjects")

    file = request.files.get("file")
    subject_id = request.form.get("subjectId") or (subjects[0]["id"] if subjects else None)
    if not file or not file.filename:
        return jsonify({"error": "file_required"}), 400

    ext = file.filename.rsplit(".", 1)[-1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        return jsonify({"error": "unsupported_file_type", "allowed": sorted(ALLOWED_EXTENSIONS)}), 400

    try:
        text, page_count = document_service.extract_text(file.stream, file.filename)
    except Exception as exc:
        return jsonify({"error": "extraction_failed", "detail": str(exc)}), 422

    material_id = f"m-{uuid.uuid4().hex[:8]}"
    title = os.path.splitext(file.filename)[0]
    material = store.create(
        "materials",
        {
            "title": title,
            "subjectId": subject_id,
            "type": ext,
            "pages": page_count or 1,
            "uploadedAt": date.today().isoformat(),
            "status": "processing",
            "summaryReady": False,
            "flashcardsReady": False,
            "quizReady": False,
            "flashcardCount": 0,
            "quizCount": 0,
            "mastery": 0,
        },
        doc_id=material_id,
    )

    app_obj = current_app._get_current_object()
    thread = threading.Thread(
        target=_process_material, args=(app_obj, store, ai, material_id, title, text), daemon=True
    )
    thread.start()

    return jsonify({"material": material}), 202


def _process_material(app_obj, store, ai, material_id, title, text):
    with app_obj.app_context():
        try:
            summary = ai.generate_summary(title, text)
            cards = ai.generate_flashcards(title, text)
            questions = ai.generate_quiz(title, text)

            store.create("summaries", summary, doc_id=material_id)
            store.create("flashcards", cards, doc_id=material_id)
            store.create("quiz_bank", questions, doc_id=material_id)

            store.update(
                "materials",
                material_id,
                {
                    "status": "ready",
                    "summaryReady": True,
                    "flashcardsReady": len(cards) > 0,
                    "quizReady": len(questions) > 0,
                    "flashcardCount": len(cards),
                    "quizCount": len(questions),
                },
            )
        except Exception as exc:  # pragma: no cover - best-effort background job
            store.update("materials", material_id, {"status": "failed", "error": str(exc)})
